using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using HMJT.Controllers;
using HMJT.DAL;
using HMJT.DTOs;
using HMJT.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging.Abstractions;
using Xunit;

namespace HMJT.Api.Tests.Controllers;

public class PresetQuestionControllerTests
{
    private const string OwnerId = "test-owner";
    private const int GameId = 1;

    // Creates a preset question for predictable test data.
    private static PresetQuestion CreatePresetQuestion(
        int id,
        string category)
    {
        return new PresetQuestion
        {
            PresetQuestionId = id,
            QuestionText = $"Preset question {id}",
            Category = category,
            Difficulty = Difficulty.Easy,
            AnswerA = "Correct answer",
            AnswerB = "Wrong answer B",
            AnswerC = "Wrong answer C",
            AnswerD = "Wrong answer D",
            CorrectAnswer = AnswerOption.A
        };
    }

    // Creates a fake repository with available preset questions
    // and one existing custom game.
    private sealed class FakeGameRepository : IGameRepository
    {
        public Game SavedGame { get; } = new Game
        {
            GameId = GameId,
            Name = "Test Custom Game",
            OwnerUserId = OwnerId
        };

        public List<PresetQuestion> AvailableQuestions { get; } =
            new()
            {
                CreatePresetQuestion(1, "Java"),
                CreatePresetQuestion(2, "Python"),
                CreatePresetQuestion(3, "C#")
            };

        // Tracks whether the controller requests a relationship update.
        public int SetPresetQuestionCallCount { get; private set; }

        public List<int> LastSelectedIds { get; private set; } =
            new();

        public FakeGameRepository()
        {
            // The game initially contains one linked preset question.
            SavedGame.PresetQuestions.Add(AvailableQuestions[0]);
        }

        public Task<Game?> GetByIdForUser(
            int id,
            string userId)
        {
            Game? result =
                SavedGame.GameId == id &&
                SavedGame.OwnerUserId == userId
                    ? SavedGame
                    : null;

            return Task.FromResult(result);
        }

        public Task<IEnumerable<Game>> GetAllForUser(
            string userId)
        {
            IEnumerable<Game> result =
                SavedGame.OwnerUserId == userId
                    ? new[] { SavedGame }
                    : Array.Empty<Game>();

            return Task.FromResult(result);
        }

        public Task<IEnumerable<PresetQuestion>>
            GetAllPresetQuestions()
        {
            return Task.FromResult<IEnumerable<PresetQuestion>>(
                AvailableQuestions);
        }

        public Task SetPresetQuestion(
            int gameId,
            IEnumerable<int> presetQuestionIds)
        {
            SetPresetQuestionCallCount++;

            LastSelectedIds = presetQuestionIds.ToList();

            SavedGame.PresetQuestions.Clear();

            foreach (var question in AvailableQuestions.Where(
                question => LastSelectedIds.Contains(
                    question.PresetQuestionId)))
            {
                SavedGame.PresetQuestions.Add(question);
            }

            return Task.CompletedTask;
        }

        // These operations are not required by the preset-question tests.
        public Task Create(Game game)
        {
            throw new NotSupportedException();
        }

        public Task Update(Game game)
        {
            throw new NotSupportedException();
        }

        public Task<bool> Delete(int id, string userId)
        {
            throw new NotSupportedException();
        }
    }

    // Creates an API controller with a simulated authenticated user.
    private static GameController CreateController(
        FakeGameRepository repository,
        string? userId = OwnerId)
    {
        ClaimsIdentity identity;

        if (userId == null)
        {
            identity = new ClaimsIdentity();
        }
        else
        {
            identity = new ClaimsIdentity(
                new[]
                {
                    new Claim(
                        ClaimTypes.NameIdentifier,
                        userId)
                },
                "TestAuthentication");
        }

        return new GameController(
            repository,
            NullLogger<GameController>.Instance)
        {
            ControllerContext = new ControllerContext
            {
                HttpContext = new DefaultHttpContext
                {
                    User = new ClaimsPrincipal(identity)
                }
            }
        };
    }

    // =====================================
    // POSITIVE TESTS
    // =====================================

    // Tests that the owner receives both available
    // and currently linked preset questions.
    [Fact]
    public async Task GetPresetQuestions_Owner_ReturnsSelection()
    {
        var repository = new FakeGameRepository();
        var controller = CreateController(repository);

        var result = await controller.GetPresetQuestions(GameId);

        var okResult = Assert.IsType<OkObjectResult>(
            result.Result);

        var selection =
            Assert.IsType<PresetQuestionSelectionDto>(
                okResult.Value);

        Assert.Equal(GameId, selection.GameId);
        Assert.Equal("Test Custom Game", selection.GameName);

        Assert.Equal(3, selection.AvailableQuestions.Count);

        Assert.Equal(
            1,
            Assert.Single(selection.SelectedPresetQuestionIds));

        Assert.Equal(
            0,
            repository.SetPresetQuestionCallCount);
    }

    // Tests that valid selections are passed to the repository
    // and the API returns 204 No Content.
    [Fact]
    public async Task SetPresetQuestions_ValidSelection_ReturnsNoContent()
    {
        var repository = new FakeGameRepository();
        var controller = CreateController(repository);

        var request = new SetPresetQuestionDto
        {
            PresetQuestionIds = new List<int> { 2, 3 }
        };

        var result = await controller.SetPresetQuestions(
            GameId,
            request);

        Assert.IsType<NoContentResult>(result);

        Assert.Equal(
            1,
            repository.SetPresetQuestionCallCount);

        Assert.Equal(
            new[] { 2, 3 },
            repository.LastSelectedIds);

        Assert.Equal(
            2,
            repository.SavedGame.PresetQuestions.Count);

        Assert.DoesNotContain(
            repository.SavedGame.PresetQuestions,
            question => question.PresetQuestionId == 1);
    }

    // Tests that an empty selection removes all existing links
    // without deleting the original preset questions.
    [Fact]
    public async Task SetPresetQuestions_EmptySelection_RemovesLinks()
    {
        var repository = new FakeGameRepository();
        var controller = CreateController(repository);

        var request = new SetPresetQuestionDto
        {
            PresetQuestionIds = new List<int>()
        };

        var result = await controller.SetPresetQuestions(
            GameId,
            request);

        Assert.IsType<NoContentResult>(result);

        Assert.Equal(
            1,
            repository.SetPresetQuestionCallCount);

        Assert.Empty(repository.LastSelectedIds);

        Assert.Empty(
            repository.SavedGame.PresetQuestions);

        Assert.Equal(
            3,
            repository.AvailableQuestions.Count);
    }

    // Tests that duplicate IDs are removed before saving.
    [Fact]
    public async Task SetPresetQuestions_DuplicateIds_SavesUniqueIds()
    {
        var repository = new FakeGameRepository();
        var controller = CreateController(repository);

        var request = new SetPresetQuestionDto
        {
            PresetQuestionIds =
                new List<int> { 1, 1, 2, 2 }
        };

        var result = await controller.SetPresetQuestions(
            GameId,
            request);

        Assert.IsType<NoContentResult>(result);

        Assert.Equal(
            new[] { 1, 2 },
            repository.LastSelectedIds);

        Assert.Equal(
            2,
            repository.SavedGame.PresetQuestions.Count);
    }

    // =====================================
    // NEGATIVE TESTS
    // =====================================

    // Tests that unauthenticated users cannot retrieve selections.
    [Fact]
    public async Task GetPresetQuestions_NoUser_ReturnsUnauthorized()
    {
        var repository = new FakeGameRepository();

        var controller = CreateController(
            repository,
            null);

        var result = await controller.GetPresetQuestions(GameId);

        Assert.IsType<UnauthorizedResult>(result.Result);

        Assert.Equal(
            0,
            repository.SetPresetQuestionCallCount);
    }

    // Tests that users cannot retrieve another user's selection.
    [Fact]
    public async Task GetPresetQuestions_NotOwner_ReturnsNotFound()
    {
        var repository = new FakeGameRepository();

        var controller = CreateController(
            repository,
            "other-user");

        var result = await controller.GetPresetQuestions(GameId);

        Assert.IsType<NotFoundResult>(result.Result);

        Assert.Equal(
            0,
            repository.SetPresetQuestionCallCount);
    }

    // Tests that unauthenticated users cannot modify relationships.
    [Fact]
    public async Task SetPresetQuestions_NoUser_ReturnsUnauthorized()
    {
        var repository = new FakeGameRepository();

        var controller = CreateController(
            repository,
            null);

        var request = new SetPresetQuestionDto
        {
            PresetQuestionIds = new List<int> { 2 }
        };

        var result = await controller.SetPresetQuestions(
            GameId,
            request);

        Assert.IsType<UnauthorizedResult>(result);

        Assert.Equal(
            0,
            repository.SetPresetQuestionCallCount);

        Assert.Equal(
            1,
            Assert.Single(
                repository.SavedGame.PresetQuestions)
                .PresetQuestionId);
    }

    // Tests that users cannot modify another user's relationships.
    [Fact]
    public async Task SetPresetQuestions_NotOwner_ReturnsNotFound()
    {
        var repository = new FakeGameRepository();

        var controller = CreateController(
            repository,
            "other-user");

        var request = new SetPresetQuestionDto
        {
            PresetQuestionIds = new List<int> { 2 }
        };

        var result = await controller.SetPresetQuestions(
            GameId,
            request);

        Assert.IsType<NotFoundResult>(result);

        Assert.Equal(
            0,
            repository.SetPresetQuestionCallCount);

        Assert.Equal(
            1,
            Assert.Single(
                repository.SavedGame.PresetQuestions)
                .PresetQuestionId);
    }

    // Tests that unknown preset-question IDs are rejected
    // without modifying existing relationships.
    [Fact]
    public async Task SetPresetQuestions_UnknownId_ReturnsBadRequest()
    {
        var repository = new FakeGameRepository();
        var controller = CreateController(repository);

        var request = new SetPresetQuestionDto
        {
            PresetQuestionIds = new List<int> { 2, 999 }
        };

        var result = await controller.SetPresetQuestions(
            GameId,
            request);

        Assert.IsType<BadRequestObjectResult>(result);

        Assert.Equal(
            0,
            repository.SetPresetQuestionCallCount);

        Assert.Equal(
            1,
            Assert.Single(
                repository.SavedGame.PresetQuestions)
                .PresetQuestionId);
    }

    // Tests that a missing ID list is rejected.
    [Fact]
    public async Task SetPresetQuestions_MissingIds_ReturnsBadRequest()
    {
        var repository = new FakeGameRepository();
        var controller = CreateController(repository);

        var request = new SetPresetQuestionDto
        {
            PresetQuestionIds = null!
        };

        var result = await controller.SetPresetQuestions(
            GameId,
            request);

        Assert.IsType<BadRequestObjectResult>(result);

        Assert.Equal(
            0,
            repository.SetPresetQuestionCallCount);

        Assert.Equal(
            1,
            Assert.Single(
                repository.SavedGame.PresetQuestions)
                .PresetQuestionId);
    }
}