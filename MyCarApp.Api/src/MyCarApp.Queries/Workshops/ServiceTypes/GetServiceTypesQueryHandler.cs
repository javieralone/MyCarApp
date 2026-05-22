using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Queries.Workshops.ServiceTypes;

public class GetServiceTypesQueryHandler : IRequestHandler<GetServiceTypesQuery, IEnumerable<ServiceTypeResponse>>
{
    public Task<IEnumerable<ServiceTypeResponse>> Handle(
        GetServiceTypesQuery request, CancellationToken cancellationToken)
    {
        IEnumerable<ServiceTypeResponse> serviceTypes = Enum.GetValues<ServiceType>()
            .Select(s => new ServiceTypeResponse(
                Key: s.ToString(),
                Label: FormatLabel(s.ToString())));

        return Task.FromResult(serviceTypes);
    }

    private static string FormatLabel(string enumName)
    {
        System.Text.StringBuilder result = new();
        foreach (char c in enumName)
        {
            if (char.IsUpper(c) && result.Length > 0)
            {
                result.Append(' ');
            }
            result.Append(c);
        }
        return result.ToString();
    }
}
