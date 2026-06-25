using Microsoft.AspNetCore.Mvc;

namespace app.Controllers; 

[ApiController]
[Route("")]
public class HealthController : ControllerBase
{
    [HttpGet("health")]
    public IActionResult Health() => Ok(new { status = "ok" });
}