namespace MyCarApp.Domain.Exceptions;

public sealed class UnavailableAppointmentSlotException : Exception
{
    public UnavailableAppointmentSlotException()
        : base("The selected workshop time slot is no longer available.")
    {
    }
}
