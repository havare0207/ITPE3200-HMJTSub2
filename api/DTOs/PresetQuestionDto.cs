using HMJT.Models;

namespace HMJT.DTOs;

// Represents a preset question available for selection.
// Answer options and correct answers are deliberately excluded.
public class PresetQuestionDto
{
    public int PresetQuestionId { get; set; }

    public string Category { get; set; } = string.Empty;

    public string QuestionText { get; set; } = string.Empty;

    public Difficulty Difficulty { get; set; }
}