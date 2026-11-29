using System.Security.Claims;
using HMJT.DAL;
using HMJT.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;

namespace HMJT.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class NotesController : ControllerBase
{
    private readonly INotesRepository _notesRepository;

    // Used to write messages to the application log.
    private readonly ILogger<NotesController> _logger;

    // Gets the repository and logger through dependency injection.
    public NotesController(
        INotesRepository notesRepository,
        ILogger<NotesController>? logger = null)
    {
        _notesRepository = notesRepository;
        _logger = logger ?? NullLogger<NotesController>.Instance;
    }

    // GET: api/notes
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Note>>> GetNotes()
    {
        var userId = User.FindFirstValue(
            ClaimTypes.NameIdentifier
        );

        if (string.IsNullOrEmpty(userId))
        {
            _logger.LogWarning("Notes request rejected: missing user ID");
            return Unauthorized();
        }

        try
        {
            var notes = await _notesRepository.GetAll(userId);

            _logger.LogInformation("Notes retrieved successfully");

            return Ok(notes);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Could not load notes");

            return StatusCode(500, "Could not load notes. Please try again.");
        }
    }

    // GET: api/notes/1
    [HttpGet("{id}")]
    public async Task<ActionResult<Note>> GetNote(int id)
    {
        var userId = User.FindFirstValue(
            ClaimTypes.NameIdentifier
        );

        if (string.IsNullOrEmpty(userId))
        {
            _logger.LogWarning("Notes request rejected: missing user ID");
            return Unauthorized();
        }

        try
        {
            var note = await _notesRepository.GetNoteById(
                id,
                userId
            );

            if (note == null)
            {
                _logger.LogWarning(
                    "Note {NoteId} was not found or access was denied", id);

                return NotFound();
            }

            _logger.LogInformation("Note {NoteId} was retrieved", id);

            return Ok(note);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Could not load note {NoteId}", id);

            return StatusCode(500, "Could not load the note. Please try again.");
        }
    }

    // POST: api/notes
    [HttpPost]
    public async Task<ActionResult<Note>> CreateNote(Note note)
    {
        var userId = User.FindFirstValue(
            ClaimTypes.NameIdentifier
        );

        if (string.IsNullOrEmpty(userId))
        {
            _logger.LogWarning("Create note rejected: missing user ID");
            return Unauthorized();
        }

        // Set the owner using the authenticated user.
        // Never trust an owner ID sent from the frontend.
        note.OwnerUserId = userId;

        try
        {
            await _notesRepository.Create(note);

            _logger.LogInformation(
                "Note {NoteId} was created", note.NoteId);

            return CreatedAtAction(
                nameof(GetNote),
                new { id = note.NoteId },
                note
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Could not create note");

            return StatusCode(500, "Could not create the note. Please try again.");
        }
    }

    // PUT: api/notes/1
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateNote(int id, Note note)
    {
        var userId = User.FindFirstValue(
            ClaimTypes.NameIdentifier
        );

        if (string.IsNullOrEmpty(userId))
        {
            _logger.LogWarning("Update note rejected: missing user ID");
            return Unauthorized();
        }

        note.NoteId = id;

        try
        {
            var updated = await _notesRepository.Update(
                note,
                userId
            );

            if (!updated)
            {
                _logger.LogWarning(
                    "Note {NoteId} was not found or access was denied", id);

                return NotFound();
            }

            _logger.LogInformation("Note {NoteId} was updated", id);

            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Could not update note {NoteId}", id);

            return StatusCode(500, "Could not update the note. Please try again.");
        }
    }

    // DELETE: api/notes/1
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteNote(int id)
    {
        var userId = User.FindFirstValue(
            ClaimTypes.NameIdentifier
        );

        if (string.IsNullOrEmpty(userId))
        {
            _logger.LogWarning("Delete note rejected: missing user ID");
            return Unauthorized();
        }

        try
        {
            var deleted = await _notesRepository.Delete(
                id,
                userId
            );

            if (!deleted)
            {
                _logger.LogWarning(
                    "Note {NoteId} was not found or access was denied", id);

                return NotFound();
            }

            _logger.LogInformation("Note {NoteId} was deleted", id);

            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Could not delete note {NoteId}", id);

            return StatusCode(500, "Could not delete the note. Please try again.");
        }
    }
}