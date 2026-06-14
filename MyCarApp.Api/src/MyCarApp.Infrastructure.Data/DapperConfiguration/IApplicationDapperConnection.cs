namespace MyCarApp.Infrastructure.Data.DapperConfiguration;

public interface IApplicationDapperConnection
{
    Task<IEnumerable<T>> QueryAsync<T>(string sql, object? parameters = null, CancellationToken cancellationToken = default);
    Task<T?> QueryFirstOrDefaultAsync<T>(string sql, object? parameters = null, CancellationToken cancellationToken = default);
    Task<int> ExecuteScalarAsync(string sql, object? parameters = null, CancellationToken cancellationToken = default);
}
