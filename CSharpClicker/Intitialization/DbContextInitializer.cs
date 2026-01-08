using CSharpClicker.Domain;
using CSharpClicker.Infrastructure.Implementations;
using Microsoft.EntityFrameworkCore;

namespace CSharpClicker.Intitialization;

public static class DbContextInitializer
{
    public static void InitializeDbContext(IServiceCollection services)
    {
        var dbFilePath = GetPathToDatabaseFile();

        services.AddDbContext<AppDbContext>(o => o.UseSqlite($"Data Source={dbFilePath}"));
    }

    public static void InitializeDataBase(AppDbContext dbContext)
    {
        dbContext.Database.Migrate();
        AddBoostsIfNotExist(dbContext);
    }

    private static void AddBoostsIfNotExist(AppDbContext dbContext)
    {
        if (dbContext.Boosts.Any())
        {
            dbContext.Boosts.RemoveRange(dbContext.Boosts);
            dbContext.SaveChanges();
        }

        var boosts = new Boost[]
        {
        new()
        {
            Title = "Капля росы",
            Price = 50,
            Profit = 10, 
            IsAuto = false, 
            Image = GetImageBytes("dew_drop .png"),
        },
        new()
        {
            Title = "Минеральная вода",
            Price = 100,
            Profit = 25, 
            IsAuto = false,
            Image = GetImageBytes("mineral_water.png"),
        },
        new()
        {
            Title = "Костная мука",
            Price = 300,
            Profit = 75, 
            IsAuto = false,
            Image = GetImageBytes("bone_meal.png"),
        },
        new()
        {
            Title = "Волшебный эликсир",
            Price = 500,
            Profit = 100, 
            IsAuto = false,
            Image = GetImageBytes("elixir.png"),
        },
        
        new()
        {
            Title = "Перегной",
            Price = 200,
            Profit = 1, 
            IsAuto = true, 
            Image = GetImageBytes("compost.png"),
        },
        new()
        {
            Title = "Солнечный дождь",
            Price = 1000,
            Profit = 10, 
            IsAuto = true,
            Image = GetImageBytes("sun_rain.png"), 
        },
        new()
        {
            Title = "Магический спрей",
            Price = 5000,
            Profit = 50, 
            IsAuto = true,
            Image = GetImageBytes("magic_spray.png"), 
        }
        };

        dbContext.Boosts.AddRange(boosts);
        dbContext.SaveChanges();

        static byte[] GetImageBytes(string imageName)
        {
            try
            {
                var filePath = Path.Combine(AppContext.BaseDirectory, "resources", imageName);
                if (File.Exists(filePath))
                {
                    return File.ReadAllBytes(filePath);
                }

                var projectDir = Directory.GetParent(AppContext.BaseDirectory).Parent.Parent.Parent.FullName;
                var projectPath = Path.Combine(projectDir, "resources", imageName);
                if (File.Exists(projectPath))
                {
                    return File.ReadAllBytes(projectPath);
                }

                Console.WriteLine($"Файл {imageName} не найден!");
                return new byte[0]; 
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Ошибка загрузки {imageName}: {ex.Message}");
                return new byte[0];
            }
        }
    }

    public static string GetPathToDatabaseFile()
    {
        var pathToLocalApplicationData = Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData);
        Directory.CreateDirectory(Path.Combine(pathToLocalApplicationData, "CSharpClicker"));

        var dbFilePath = Path.Combine(pathToLocalApplicationData, "CSharpClicker", "CSharpClicker.db");

        return dbFilePath;
    }
}