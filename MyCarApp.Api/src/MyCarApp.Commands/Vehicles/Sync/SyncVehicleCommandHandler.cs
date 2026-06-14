using MediatR;

namespace MyCarApp.Commands.Vehicles.Sync;

public class SyncVehicleCommandHandler : IRequestHandler<SyncVehicleCommand, bool>
{
    public Task<bool> Handle(SyncVehicleCommand request, CancellationToken cancellationToken)
    {
        throw new NotImplementedException();
    }
}
