namespace MyN8n.Backend.Tests;

public sealed class StubHttpClientFactory : IHttpClientFactory
{
    private readonly HttpMessageHandler _handler;

    public StubHttpClientFactory(HttpMessageHandler? handler = null)
    {
        _handler = handler ?? new FakeHandler();
    }

    public HttpClient CreateClient(string name) => new(_handler, disposeHandler: false);

    private sealed class FakeHandler : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
            => throw new InvalidOperationException("Unexpected outbound HTTP call in test: " + request.RequestUri);
    }
}
