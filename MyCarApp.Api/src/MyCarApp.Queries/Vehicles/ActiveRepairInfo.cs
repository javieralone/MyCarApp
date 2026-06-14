namespace MyCarApp.Queries.Vehicles;

public record ActiveRepairInfo(
    string WorkshopName,
    string WorkshopAddress,
    string WorkshopPhone,
    string Status,
    DateTime? EstimatedCompletionDate
);
