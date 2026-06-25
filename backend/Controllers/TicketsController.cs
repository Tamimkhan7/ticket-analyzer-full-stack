using app.Data;
using app.DTOs;
using app.Services;
using Microsoft.AspNetCore.Mvc;

namespace app.Controllers;

[ApiController]
[Route("api/tickets")]
public class TicketsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly AiService _ai;

    public TicketsController(AppDbContext db, AiService ai)
    {
        _db = db;
        _ai = ai;
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTicketRequest req)
    {
       
        var userEmail = HttpContext.Session.GetString("userEmail");
        if (string.IsNullOrEmpty(userEmail))
            return Unauthorized(new { message = "Please log in first." });

        var result = await _ai.AnalyzeAsync(req.Message);

        var ticket = new Ticket
        {
            Title = req.Title,
            Message = req.Message,
            Category = req.Category,
            Sentiment = result.Sentiment,
            Confidence = result.Confidence,
            CreatedAt = DateTime.UtcNow
        };

        _db.Tickets.Add(ticket);
        await _db.SaveChangesAsync();

        return Ok(new TicketResponse
        {
            Id = ticket.Id,
            Title = ticket.Title,
            Category = ticket.Category,
            Sentiment = ticket.Sentiment,
            Confidence = ticket.Confidence,
            CreatedAt = ticket.CreatedAt
        });
    }

    [HttpGet]
    public IActionResult GetAll()
    {
        var userEmail = HttpContext.Session.GetString("userEmail");
        if (string.IsNullOrEmpty(userEmail))
            return Unauthorized(new { message = "Please log in first." });

        var tickets = _db.Tickets
            .OrderByDescending(t => t.CreatedAt)
            .Select(t => new TicketResponse
            {
                Id = t.Id,
                Title = t.Title,
                Category = t.Category,
                Sentiment = t.Sentiment,
                Confidence = t.Confidence,
                CreatedAt = t.CreatedAt
            }).ToList();

        return Ok(tickets);
    }
}