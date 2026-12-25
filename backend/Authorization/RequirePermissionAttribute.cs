using System.Security.Claims;
using backend.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.EntityFrameworkCore;

namespace backend.Authorization;

/// <summary>
/// Authorizes the request if any of the current user's assigned roles has at least one of the specified permissions.
/// </summary>
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method, AllowMultiple = false)]
public sealed class RequirePermissionAttribute : TypeFilterAttribute
{
    public RequirePermissionAttribute(params string[] permissions)
        : base(typeof(RequirePermissionFilter))
    {
        Arguments = new object[] { permissions };
    }

    private sealed class RequirePermissionFilter : IAsyncAuthorizationFilter
    {
        private readonly AppDbContext _dbContext;
        private readonly string[] _permissions;

        public RequirePermissionFilter(AppDbContext dbContext, string[] permissions)
        {
            _dbContext = dbContext;
            _permissions = permissions;
        }

        public async Task OnAuthorizationAsync(AuthorizationFilterContext context)
        {
            var rawUserId = context.HttpContext.User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(rawUserId, out var userId))
            {
                context.Result = new UnauthorizedResult();
                return;
            }

            var hasPermission = await _dbContext.UserRoles
                .Where(ur => ur.UserId == userId)
                .AnyAsync(ur => _dbContext.RolePermissions.Any(rp =>
                    rp.RoleId == ur.RoleId && _permissions.Contains(rp.PermissionName)));

            if (!hasPermission)
            {
                context.Result = new ObjectResult(new
                {
                    message = $"Your assigned roles do not allow {string.Join(" or ", _permissions)}."
                })
                {
                    StatusCode = StatusCodes.Status403Forbidden
                };
            }
        }
    }
}
