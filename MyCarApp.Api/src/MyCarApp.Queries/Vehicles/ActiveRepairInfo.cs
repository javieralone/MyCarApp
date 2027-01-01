namespace MyCarApp.Queries.Vehicles;

public record ActiveRepairInfo(
    Guid WorkshopId,
    string WorkshopName,
    string WorkshopAddress,
    string WorkshopPhone,
    string Status,
    DateTime? EstimatedCompletionDate
);
