using System.ComponentModel.DataAnnotations;

namespace HMJT.DTOs;

// Represents the preset questions selected for a custom game.
public class SetPresetQuestionDto
{
    [Required]
    public List<int> PresetQuestionIds { get; set; } = null!;
}