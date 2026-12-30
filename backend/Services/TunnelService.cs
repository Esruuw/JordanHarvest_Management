using backend.DTOs;
using backend.Models;
using backend.Repositories;

namespace backend.Services;

public class TunnelService : ITunnelService
{
    private readonly ITunnelRepository _tunnelRepository;
    private readonly IAuditLogService _auditLogService;

    public TunnelService(ITunnelRepository tunnelRepository, IAuditLogService auditLogService)
    {
        _tunnelRepository = tunnelRepository;
        _auditLogService = auditLogService;
    }

    public async Task<List<TunnelDto>> GetAllAsync()
    {
        var tunnels = await _tunnelRepository.GetAllAsync();
        return tunnels.Select(MapToDto).ToList();
    }

    public async Task<TunnelDto?> GetByIdAsync(int tunnelId)
    {
        var tunnel = await _tunnelRepository.GetByIdAsync(tunnelId);
        return tunnel is null ? null : MapToDto(tunnel);
    }

    public async Task<TunnelDto> CreateAsync(CreateTunnelDto dto, int? performedByUserId)
    {
        var name = dto.Name.Trim();
        var existing = await _tunnelRepository.GetByNameAsync(name);
        if (existing is not null)
        {
            throw new InvalidOperationException($"Tunnel '{name}' already exists.");
        }

        var tunnel = new Tunnel
        {
            Name = name,
            Description = dto.Description?.Trim()
        };

        await _tunnelRepository.AddAsync(tunnel);
        await _auditLogService.LogAsync(performedByUserId, "CreateTunnel", "Tunnel", tunnel.TunnelId.ToString(), $"Created tunnel '{tunnel.Name}'.");

        return MapToDto(tunnel);
    }

    public async Task<TunnelDto?> UpdateAsync(int tunnelId, UpdateTunnelDto dto, int? performedByUserId)
    {
        var tunnel = await _tunnelRepository.GetByIdAsync(tunnelId);
        if (tunnel is null)
        {
            return null;
        }

        var name = dto.Name.Trim();
        var existingWithName = await _tunnelRepository.GetByNameAsync(name);
        if (existingWithName is not null && existingWithName.TunnelId != tunnelId)
        {
            throw new InvalidOperationException($"Another tunnel named '{name}' already exists.");
        }

        tunnel.Name = name;
        tunnel.Description = dto.Description?.Trim();

        await _tunnelRepository.UpdateAsync(tunnel);
        await _auditLogService.LogAsync(performedByUserId, "UpdateTunnel", "Tunnel", tunnel.TunnelId.ToString(), $"Updated tunnel '{tunnel.Name}'.");

        return MapToDto(tunnel);
    }

    public async Task<bool> DeleteAsync(int tunnelId, int? performedByUserId)
    {
        var tunnel = await _tunnelRepository.GetByIdAsync(tunnelId);
        if (tunnel is null)
        {
            return false;
        }

        if (await _tunnelRepository.IsUsedInHarvestsAsync(tunnelId))
        {
            throw new InvalidOperationException($"Cannot delete tunnel '{tunnel.Name}' because it is used in existing harvest records.");
        }

        await _tunnelRepository.DeleteAsync(tunnel);
        await _auditLogService.LogAsync(performedByUserId, "DeleteTunnel", "Tunnel", tunnelId.ToString(), $"Deleted tunnel '{tunnel.Name}'.");

        return true;
    }

    private static TunnelDto MapToDto(Tunnel tunnel) => new()
    {
        TunnelId = tunnel.TunnelId,
        Name = tunnel.Name,
        Description = tunnel.Description
    };
}
