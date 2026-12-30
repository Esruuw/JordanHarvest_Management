using backend.DTOs;

namespace backend.Services;

public interface ITunnelService
{
    Task<List<TunnelDto>> GetAllAsync();
    Task<TunnelDto?> GetByIdAsync(int tunnelId);
    Task<TunnelDto> CreateAsync(CreateTunnelDto dto, int? performedByUserId);
    Task<TunnelDto?> UpdateAsync(int tunnelId, UpdateTunnelDto dto, int? performedByUserId);
    Task<bool> DeleteAsync(int tunnelId, int? performedByUserId);
}
