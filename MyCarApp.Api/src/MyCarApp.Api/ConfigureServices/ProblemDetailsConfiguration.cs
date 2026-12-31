using FluentValidation;
using Hellang.Middleware.ProblemDetails;
using MyCarApp.Infrastructure.CrossCutting.Authentications;
using MyCarApp.Domain.Exceptions;
using ProblemDetailsOptions = Hellang.Middleware.ProblemDetails.ProblemDetailsOptions;

namespace MyCarApp.Api.ConfigureServices;

internal static class ProblemDetailsConfiguration
{
    internal static void ConfigureProblemDetails(ProblemDetailsOptions options, IWebHostEnvironment environment)
    {
        // This is the default behavior; only include exception details in a development environment.
        options.IncludeExceptionDetails = (ctx, ex) => environment.IsDevelopment();

        // This will map NotImplementedException to the 501 Not Implemented status code.
        options.MapToStatusCode<NotImplementedException>(StatusCodes.Status501NotImplemented);

        // This will map HttpRequestException to the 503 Service Unavailable status code.
        options.MapToStatusCode<HttpRequestException>(StatusCodes.Status503ServiceUnavailable);

        options.MapToStatusCode<ValidationException>(StatusCodes.Status400BadRequest);
        options.MapToStatusCode<LoginException>(StatusCodes.Status401Unauthorized);
        options.MapToStatusCode<InvalidRefreshTokenException>(StatusCodes.Status401Unauthorized);
        options.MapToStatusCode<AuthenticationException>(StatusCodes.Status401Unauthorized);
        options.MapToStatusCode<InvalidPasswordResetTokenException>(StatusCodes.Status400BadRequest);
        options.MapToStatusCode<UserAlreadyExistsException>(StatusCodes.Status409Conflict);
        options.MapToStatusCode<DuplicateLicensePlateException>(StatusCodes.Status409Conflict);
        options.MapToStatusCode<KeyNotFoundException>(StatusCodes.Status404NotFound);
        options.MapToStatusCode<UnauthorizedAccessException>(StatusCodes.Status403Forbidden);
        options.MapToStatusCode<InvalidOperationException>(StatusCodes.Status400BadRequest);
        options.MapToStatusCode<UnavailableAppointmentSlotException>(StatusCodes.Status409Conflict);

        // Because exceptions are handled polymorphically, this will act as a "catch all" mapping, which is why it's added last.
        // If an exception other than NotImplementedException and HttpRequestException is thrown, this will handle it.
        options.Map<Exception>(ex => new StatusCodeProblemDetails(StatusCodes.Status500InternalServerError));
    }
}
