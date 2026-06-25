// Controllers/AuthController.cs
using app.Data;
using app.DTOs;
using Microsoft.AspNetCore.Mvc;

namespace app.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _db;
    public AuthController(AppDbContext db) => _db = db;

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest req)
    {
        if (_db.Users.Any(u => u.Email == req.Email))
            return BadRequest(new { message = "Email already registered." });

        var user = new User
        {
            Name = req.Name,
            Email = req.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password)
        };
        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        HttpContext.Session.SetString("userEmail", user.Email);
        HttpContext.Session.SetString("userName", user.Name);
        return Ok(new AuthResponse { Name = user.Name, Email = user.Email, Message = "Registered successfully." });
    }

    [HttpPost("login")]
    public IActionResult Login([FromBody] LoginRequest req)
    {
        var user = _db.Users.FirstOrDefault(u => u.Email == req.Email);
        if (user == null || !BCrypt.Net.BCrypt.Verify(req.Password, user.PasswordHash))
            return Unauthorized(new { message = "Invalid email or password." });

        HttpContext.Session.SetString("userEmail", user.Email);
        HttpContext.Session.SetString("userName", user.Name);
        return Ok(new AuthResponse { Name = user.Name, Email = user.Email, Message = "Logged in successfully." });
    }

    [HttpPost("logout")]
    public IActionResult Logout()
    {
        HttpContext.Session.Clear();
        return Ok(new { message = "Logged out." });
    }

    [HttpGet("me")]
    public IActionResult Me()
    {
        var email = HttpContext.Session.GetString("userEmail");
        var name = HttpContext.Session.GetString("userName");
        if (string.IsNullOrEmpty(email))
            return Unauthorized(new { message = "Not logged in." });
        return Ok(new { name, email });
    }
}