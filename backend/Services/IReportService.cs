using backend.DTOs;

namespace backend.Services;

public interface IReportService
{
    Task<DailyProductionReportDto> GetDailyReportAsync(DateOnly date, int? groupId = null, int? tunnelId = null);
    Task<MonthlyProductionReportDto> GetMonthlyReportAsync(int year, int month, int? groupId = null, int? tunnelId = null);
    Task<AnnualProductionReportDto> GetAnnualReportAsync(int year, int? groupId = null, int? tunnelId = null);
    Task<List<GroupProductionReportDto>> GetGroupComparisonAsync(DateOnly? fromDate = null, DateOnly? toDate = null, int? groupId = null, int? tunnelId = null);
}
