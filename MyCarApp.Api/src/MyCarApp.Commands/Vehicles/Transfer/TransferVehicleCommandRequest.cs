namespace MyCarApp.Commands.Vehicles.Transfer;

public class TransferVehicleCommandRequest
{
    public Guid TargetUserId { get; set; } = Guid.Empty;
    public string LicensePlate { get; set; } = string.Empty;
}
