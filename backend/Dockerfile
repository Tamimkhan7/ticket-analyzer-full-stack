FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 8080
EXPOSE 8081

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["ticket-analyzer.csproj", "."]
RUN dotnet restore "ticket-analyzer.csproj"
COPY . .
RUN dotnet build "ticket-analyzer.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "ticket-analyzer.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "ticket-analyzer.dll"]