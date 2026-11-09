FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY MyN8n.Backend.csproj ./
RUN dotnet restore MyN8n.Backend.csproj
COPY . ./
RUN dotnet publish MyN8n.Backend.csproj -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
RUN apt-get update \
    && apt-get install -y --no-install-recommends postgresql-client gzip ca-certificates \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=build /app ./
ENV ASPNETCORE_ENVIRONMENT=Production \
    DOTNET_EnableDiagnostics=0 \
    PORT=4000
EXPOSE 4000
USER app
ENTRYPOINT ["dotnet", "MyN8n.Backend.dll"]
