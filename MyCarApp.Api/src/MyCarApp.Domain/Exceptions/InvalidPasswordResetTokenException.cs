namespace MyCarApp.Domain.Exceptions;

public class InvalidPasswordResetTokenException : Exception
{
    public InvalidPasswordResetTokenException() : base("Invalid or expired password reset token.")
    {
    }
}
