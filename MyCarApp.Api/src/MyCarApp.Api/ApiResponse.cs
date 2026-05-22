namespace MyCarApp.Api;

public class ApiResponse<T>
{
    public T? Data { get; set; }
    public string Message { get; set; } = string.Empty;
    public bool Success { get; set; }

    public static ApiResponse<T> Ok(T data, string message = "") =>
        new() { Data = data, Success = true, Message = message };

    public static ApiResponse<T> Fail(string message) =>
        new() { Data = default, Success = false, Message = message };
}
