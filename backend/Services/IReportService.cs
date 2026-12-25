using backend.DTOs;

namespace backend.Services;

public interface IReportService
{
    Task<DailyProductionReportDto> GetDailyReportAsync(DateOnly date, int? groupId = null);
    Task<MonthlyProductionReportDto> GetMonthlyReportAsync(int year, int month, int? groupId = null);
    Task<AnnualProductionReportDto> GetAnnualReportAsync(int year, int? groupId = null);
    Task<List<GroupProductionReportDto>> GetGroupComparisonAsync(DateOnly? fromDate = null, DateOnly? toDate = null);
}
