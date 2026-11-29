namespace HMJT.DTOs;

// Contains available and currently selected preset questions.
public class PresetQuestionSelectionDto
{
    public int GameId { get; set; }

    public string GameName { get; set; } = string.Empty;

    public List<int> SelectedPresetQuestionIds { get; set; } = new();

    public List<PresetQuestionDto> AvailableQuestions { get; set; } = new();
}