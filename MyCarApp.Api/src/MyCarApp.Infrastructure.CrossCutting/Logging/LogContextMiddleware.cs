using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using System.Diagnostics;

namespace MyCarApp.Infrastructure.CrossCutting.Logging;

public class LogContextMiddleware
{
    private readonly RequestDelegate next;
    private readonly ILogger<LogContextMiddleware> logger;

    public LogContextMiddleware(RequestDelegate next, ILogger<LogContextMiddleware> logger)
    {
        this.next = next;
        this.logger = logger;
    }

    public Task InvokeAsync(HttpContext context)
    {
        Dictionary<string, object> correlationHeaders = Activity.Current.Baggage.Distinct().ToDictionary(b => b.Key, b => (object)b.Value);

        using (logger.BeginScope(correlationHeaders))
        {
            return next(context);
        }
    }
}
