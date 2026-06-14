namespace MyCarApp.Queries.Workshops.Availability;

public record WorkshopDayAvailability(string Date, IEnumerable<string> Slots);
