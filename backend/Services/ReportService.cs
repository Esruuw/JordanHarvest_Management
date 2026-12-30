using backend.DTOs;
using backend.Repositories;

namespace backend.Services;

public class ReportService : IReportService
{
    private readonly IGroupRepository _groupRepository;
    private readonly IHarvestRepository _harvestRepository;
    private readonly IProcessingRepository _processingRepository;

    public ReportService(
        IGroupRepository groupRepository,
        IHarvestRepository harvestRepository,
        IProcessingRepository processingRepository)
    {
        _groupRepository = groupRepository;
        _harvestRepository = harvestRepository;
        _processingRepository = processingRepository;
    }

    public async Task<DailyProductionReportDto> GetDailyReportAsync(DateOnly date, int? groupId = null, int? tunnelId = null)
    {
        var breakdown = await BuildGroupBreakdownAsync(date, date, groupId, tunnelId);
        var (totalHarvested, totalClean, totalRejected, efficiency, rejectionRate) = Summarize(breakdown);

        return new DailyProductionReportDto
        {
            Date = date,
            TotalHarvestedKg = totalHarvested,
            TotalCleanKg = totalClean,
            TotalRejectedKg = totalRejected,
            CleaningEfficiencyPercent = efficiency,
            RejectionRatePercent = rejectionRate,
            GroupBreakdown = breakdown
        };
    }

    public async Task<MonthlyProductionReportDto> GetMonthlyReportAsync(int year, int month, int? groupId = null, int? tunnelId = null)
    {
        var fromDate = new DateOnly(year, month, 1);
        var toDate = fromDate.AddMonths(1).AddDays(-1);
        var breakdown = await BuildGroupBreakdownAsync(fromDate, toDate, groupId, tunnelId);
        var (totalHarvested, totalClean, totalRejected, efficiency, rejectionRate) = Summarize(breakdown);

        return new MonthlyProductionReportDto
        {
            Year = year,
            Month = month,
            TotalHarvestedKg = totalHarvested,
            TotalCleanKg = totalClean,
            TotalRejectedKg = totalRejected,
            CleaningEfficiencyPercent = efficiency,
            RejectionRatePercent = rejectionRate,
            GroupBreakdown = breakdown
        };
    }

    public async Task<AnnualProductionReportDto> GetAnnualReportAsync(int year, int? groupId = null, int? tunnelId = null)
    {
        var fromDate = new DateOnly(year, 1, 1);
        var toDate = new DateOnly(year, 12, 31);
        var breakdown = await BuildGroupBreakdownAsync(fromDate, toDate, groupId, tunnelId);
        var (totalHarvested, totalClean, totalRejected, efficiency, rejectionRate) = Summarize(breakdown);

        return new AnnualProductionReportDto
        {
            Year = year,
            TotalHarvestedKg = totalHarvested,
            TotalCleanKg = totalClean,
            TotalRejectedKg = totalRejected,
            CleaningEfficiencyPercent = efficiency,
            RejectionRatePercent = rejectionRate,
            GroupBreakdown = breakdown
        };
    }

    public async Task<List<GroupProductionReportDto>> GetGroupComparisonAsync(
        DateOnly? fromDate = null,
        DateOnly? toDate = null,
        int? groupId = null,
        int? tunnelId = null)
    {
        return await BuildGroupBreakdownAsync(fromDate, toDate, groupId, tunnelId);
    }

    private async Task<List<GroupProductionReportDto>> BuildGroupBreakdownAsync(DateOnly? fromDate, DateOnly? toDate, int? groupId, int? tunnelId = null)
    {
        var groups = await _groupRepository.GetAllAsync();
        if (groupId.HasValue)
        {
            groups = groups.Where(g => g.GroupId == groupId.Value).ToList();
        }

        var harvests = await _harvestRepository.GetAllAsync(groupId, fromDate, toDate);
        var processings = await _processingRepository.GetAllAsync(groupId, fromDate, toDate);

        if (tunnelId.HasValue)
        {
            harvests = harvests.Where(h => h.TunnelId == tunnelId.Value).ToList();
            processings = processings.Where(p => p.HarvestRecord.TunnelId == tunnelId.Value).ToList();
        }

        var result = new List<GroupProductionReportDto>();
        foreach (var group in groups)
        {
            var groupHarvests = harvests
                .Where(h => h.GroupId == group.GroupId)
                .ToList();

            var groupHarvested = groupHarvests.Sum(h => h.TotalKg);

            var groupTunnels = groupHarvests
                .Select(h => h.TunnelNavigation?.Name ?? h.Tunnel)
                .Where(t => !string.IsNullOrWhiteSpace(t))
                .Select(t => t!.Trim())
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .OrderBy(t => t)
                .ToList();

            var groupProcessings = processings
                .Where(p => p.HarvestRecord.GroupId == group.GroupId)
                .ToList();

            var groupClean = groupProcessings.Sum(p => p.CleanKg);
            var groupRejected = groupProcessings.Sum(p => p.RejectedKg);
            var groupProcessed = groupClean + groupRejected;

            // Section 6.1 formulas
            var efficiency = groupProcessed > 0 ? Math.Round((groupClean / groupProcessed) * 100m, 2) : 0m;
            var rejectionRate = groupProcessed > 0 ? Math.Round((groupRejected / groupProcessed) * 100m, 2) : 0m;

            result.Add(new GroupProductionReportDto
            {
                GroupId = group.GroupId,
                GroupName = group.GroupName,
                Tunnel = groupTunnels.Count > 0 ? string.Join(", ", groupTunnels) : null,
                TotalHarvestedKg = groupHarvested,
                TotalProcessedKg = groupProcessed,
                TotalCleanKg = groupClean,
                TotalRejectedKg = groupRejected,
                PendingProcessingKg = Math.Max(0, groupHarvested - groupProcessed),
                CleaningEfficiencyPercent = efficiency,
                RejectionRatePercent = rejectionRate
            });
        }

        return result;
    }

    private static (decimal TotalHarvested, decimal TotalClean, decimal TotalRejected, decimal Efficiency, decimal RejectionRate)
        Summarize(List<GroupProductionReportDto> breakdown)
    {
        var totalHarvested = breakdown.Sum(b => b.TotalHarvestedKg);
        var totalClean = breakdown.Sum(b => b.TotalCleanKg);
        var totalRejected = breakdown.Sum(b => b.TotalRejectedKg);
        var totalProcessed = totalClean + totalRejected;

        var efficiency = totalProcessed > 0 ? Math.Round((totalClean / totalProcessed) * 100m, 2) : 0m;
        var rejectionRate = totalProcessed > 0 ? Math.Round((totalRejected / totalProcessed) * 100m, 2) : 0m;

        return (totalHarvested, totalClean, totalRejected, efficiency, rejectionRate);
    }
}
