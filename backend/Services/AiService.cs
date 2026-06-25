namespace app.Services;

public class SentimentResult
{
    public string Sentiment { get; set; } = string.Empty;
    public float Confidence { get; set; }
}

public class AiService
{
    private readonly HttpClient _http;
    private readonly string _aiBaseUrl;

    public AiService(HttpClient http, IConfiguration config)
    {
        _http = http;
        _aiBaseUrl = config["AI_SERVICE_URL"] ?? "";
        Console.WriteLine($"AI Service URL: '{_aiBaseUrl}'");
    }

    public async Task<SentimentResult> AnalyzeAsync(string text)
    {
       
        if (!string.IsNullOrEmpty(_aiBaseUrl))
        {
            try
            {
                var payload = new { text };
                var response = await _http.PostAsJsonAsync($"{_aiBaseUrl}/analyze", payload);
                response.EnsureSuccessStatusCode();
                var result = await response.Content.ReadFromJsonAsync<SentimentResult>();
                Console.WriteLine($"AI Result: {result!.Sentiment} ({result.Confidence})");
                return result!;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"AI Service Error: {ex.Message}, falling back to mock");
            }
        }

        // Mock fallback
        Console.WriteLine("Using mock sentiment analysis");
        await Task.Delay(200);
        return new SentimentResult
        {
            Sentiment = GetMockSentiment(text),
            Confidence = new Random().Next(70, 99) / 100f
        };
    }

    private string GetMockSentiment(string text)
    {
        var lower = text.ToLower();
        var positive = new[] { "good", "great", "excellent", "amazing", "wonderful", "happy", "love", "best", "awesome", "fantastic" };
        var negative = new[] { "bad", "terrible", "awful", "horrible", "angry", "sad", "hate", "worst", "poor", "disappointed" };

        foreach (var w in positive) if (lower.Contains(w)) return "POSITIVE";
        foreach (var w in negative) if (lower.Contains(w)) return "NEGATIVE";
        return "NEUTRAL";
    }
}