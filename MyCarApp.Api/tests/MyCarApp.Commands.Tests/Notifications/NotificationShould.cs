using MyCarApp.Domain.Entities;
using System;
using Xunit;

namespace MyCarApp.Commands.Tests.Notifications;

public class NotificationShould
{
    [Fact]
    public void AssignNotificationToItsRecipient()
    {
        Guid recipientId = Guid.NewGuid();

        Notification notification = Notification.Create(
            recipientId,
            "Vehicle Transfer Request",
            "A transfer request is waiting.",
            "transfer",
            Guid.NewGuid());

        Assert.Equal(recipientId, notification.UserId);
    }
}
