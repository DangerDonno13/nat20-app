using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using Nat20Server.Auth;
using Nat20Server.Services;

namespace Nat20Server.Controllers;

[Authorize]
[ApiController]
[Route("api/campaign/{campaignId}/sessions")]
public class SessionController(CampaignService campaigns, SessionService sessions) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List(string campaignId)
    {
        var denied = await CheckOwnerAsync(campaignId);
        if (denied != null) return denied;
        return Ok(await sessions.ListAsync(campaignId));
    }

    [HttpPost]
    public async Task<IActionResult> Create(string campaignId, CreateSessionRequest request)
    {
        var denied = await CheckOwnerAsync(campaignId);
        if (denied != null) return denied;
        if (string.IsNullOrWhiteSpace(request.Name)) return BadRequest("Enter a session name.");

        var session = await sessions.CreateAsync(campaignId, request.Name.Trim());
        return StatusCode(StatusCodes.Status201Created, session);
    }

    [HttpPut("{sessionId}/notes/{tab}")]
    public async Task<IActionResult> SaveTab(string campaignId, string sessionId, string tab,
        SaveSessionNoteRequest request)
    {
        var denied = await CheckOwnerAsync(campaignId);
        if (denied != null) return denied;
        if (!ObjectId.TryParse(sessionId, out _)) return NotFound();
        if (request.Text is null) return BadRequest("Supply the note text.");

        var found = await sessions.SaveTabAsync(campaignId, sessionId, tab, request.Text);
        if (!found) return NotFound();
        return NoContent();
    }

    private async Task<IActionResult?> CheckOwnerAsync(string campaignId)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized();
        if (!ObjectId.TryParse(campaignId, out _)) return NotFound();

        var campaign = await campaigns.GetCampaignByIdAsync(campaignId);
        if (campaign == null) return NotFound();
        if (campaign.OwnerId != userId) return Forbid();
        return null;
    }
}

public record CreateSessionRequest(string? Name);
public record SaveSessionNoteRequest(string? Text);
