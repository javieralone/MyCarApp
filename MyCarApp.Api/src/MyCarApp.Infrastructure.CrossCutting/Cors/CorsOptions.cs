namespace MyCarApp.Infrastructure.CrossCutting.Cors;

public class CorsOptions
{
    public string[] Origins { get; set; }

    public string[] Methods { get; set; }

    public string[] Headers { get; set; }

    public bool AllowCredentials { get; set; } = true;
}
