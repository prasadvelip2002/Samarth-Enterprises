using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using SamarthEnterprises.Domain.Entities;
using SamarthEnterprises.Domain.Enums;

namespace SamarthEnterprises.Infrastructure.Data;

public static class DatabaseSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        await db.Database.MigrateAsync();

        // 1. Seed Roles
        var roleNames = new[]
        {
            ("SuperAdmin", "Full system ownership and configuration"),
            ("Admin", "Storefront, catalog, orders, and operations management"),
            ("SalesManager", "Orders, enquiries, rentals, and customer management"),
            ("InventoryManager", "Product catalog, stock levels, and inventory transactions"),
            ("ServiceManager", "Service tickets, installations, and AMC contracts"),
            ("Customer", "Registered buyer and business account")
        };

        foreach (var (name, desc) in roleNames)
        {
            if (!await db.Roles.AnyAsync(r => r.Name == name))
            {
                db.Roles.Add(new Role { Name = name, Description = desc });
            }
        }
        await db.SaveChangesAsync();

        // 2. Seed Users (SuperAdmin + Demo Customer)
        if (!await db.Users.AnyAsync(u => u.Email == "admin@samarthenterprises.in"))
        {
            var superAdminRole = await db.Roles.FirstAsync(r => r.Name == "SuperAdmin");
            var adminUser = new User
            {
                FullName = "Samarth Enterprises Admin",
                Email = "admin@samarthenterprises.in",
                Phone = "+91 90829 93647",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123456"),
                IsActive = true
            };
            db.Users.Add(adminUser);
            db.UserRoles.Add(new UserRole { UserId = adminUser.Id, RoleId = superAdminRole.Id });
            await db.SaveChangesAsync();
        }

        Customer demoCustomer;
        if (!await db.Users.AnyAsync(u => u.Email == "customer@samarthenterprises.in"))
        {
            var customerRole = await db.Roles.FirstAsync(r => r.Name == "Customer");
            var custUser = new User
            {
                FullName = "Aarav Kulkarni (Demo Customer)",
                Email = "customer@samarthenterprises.in",
                Phone = "+91 98201 00001",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Customer@123456"),
                IsActive = true
            };
            demoCustomer = new Customer
            {
                UserId = custUser.Id,
                CompanyName = "Demo Hospitality Lounge",
                IsActive = true
            };
            db.Users.Add(custUser);
            db.UserRoles.Add(new UserRole { UserId = custUser.Id, RoleId = customerRole.Id });
            db.Customers.Add(demoCustomer);
            db.Wishlists.Add(new Wishlist { CustomerId = demoCustomer.Id });
            db.Addresses.Add(new Address
            {
                CustomerId = demoCustomer.Id,
                Label = "Office",
                FullName = "Aarav Kulkarni",
                Phone = "+91 98201 00001",
                AddressLine1 = "Suite 402, Business Plaza, Andheri East",
                City = "Mumbai",
                State = "Maharashtra",
                Pincode = "400069",
                IsDefault = true
            });
            await db.SaveChangesAsync();
        }
        else
        {
            demoCustomer = await db.Customers.Include(c => c.User).FirstAsync(c => c.User.Email == "customer@samarthenterprises.in");
        }

        // 3. Seed Categories
        if (!await db.Categories.AnyAsync())
        {
            db.Categories.AddRange(
                new Category { Name = "Coffee Machines", Slug = "coffee-machines", Description = "Commercial, fully automatic, semi-automatic, and bean-to-cup coffee machines.", ImageUrl = "/images/cat-machines.jpg", DisplayOrder = 1, IsActive = true, ShowOnHomepage = true },
                new Category { Name = "Coffee Beans", Slug = "coffee-beans", Description = "Freshly roasted Arabica, Espresso, and traditional South Indian filter coffee blends.", ImageUrl = "/images/cat-beans.jpg", DisplayOrder = 2, IsActive = true, ShowOnHomepage = true },
                new Category { Name = "Coffee Premixes", Slug = "coffee-premixes", Description = "Instant vending coffee premixes, cappuccino, and hot chocolate blends.", ImageUrl = "/images/product-frother.jpg", DisplayOrder = 3, IsActive = true, ShowOnHomepage = true },
                new Category { Name = "White Label Coffee", Slug = "white-label-coffee", Description = "Custom coffee branding, private label blends, and tailored packaging solutions.", ImageUrl = "/images/product-arabica-beans.jpg", DisplayOrder = 4, IsActive = true, ShowOnHomepage = true },
                new Category { Name = "Café Solutions", Slug = "cafe-solutions", Description = "End-to-end espresso setups, grinders, barware, and commercial café workflows.", ImageUrl = "/images/cat-cafe.jpg", DisplayOrder = 5, IsActive = true, ShowOnHomepage = true },
                new Category { Name = "Office Coffee Solutions", Slug = "office-coffee-solutions", Description = "Hassle-free bean-to-cup and premix vending solutions for modern workplaces.", ImageUrl = "/images/machine-bosch-vero.jpg", DisplayOrder = 6, IsActive = true, ShowOnHomepage = true },
                new Category { Name = "Accessories", Slug = "accessories", Description = "Grinders, milk frothers, coffee cups, and machine cleaning essentials.", ImageUrl = "/images/product-grinder.jpg", DisplayOrder = 7, IsActive = true, ShowOnHomepage = false }
            );
            await db.SaveChangesAsync();
        }

        // 4. Seed Brands
        if (!await db.Brands.AnyAsync())
        {
            db.Brands.AddRange(
                new Brand { Name = "Bosch", Slug = "bosch", Description = "Precision German-engineered automatic coffee systems.", DisplayOrder = 1, IsActive = true },
                new Brand { Name = "Vero", Slug = "vero", Description = "Modern automatic coffee baristas built for homes and offices.", DisplayOrder = 2, IsActive = true },
                new Brand { Name = "Casadio", Slug = "casadio", Description = "Italian commercial espresso machines engineered for cafés.", DisplayOrder = 3, IsActive = true },
                new Brand { Name = "Godrej Ecostar", Slug = "godrej-ecostar", Description = "Reliable commercial beverage vending and dispensing systems.", DisplayOrder = 4, IsActive = true },
                new Brand { Name = "Samarth Signature", Slug = "samarth-signature", Description = "Curated coffee beans, premixes, and accessories by Samarth Enterprises.", DisplayOrder = 5, IsActive = true }
            );
            await db.SaveChangesAsync();
        }

        // 5. Seed Products & Inventory
        if (!await db.Products.AnyAsync())
        {
            var cats = await db.Categories.ToDictionaryAsync(c => c.Slug, c => c.Id);
            var brands = await db.Brands.ToDictionaryAsync(b => b.Slug, b => b.Id);

            var seedProducts = new List<(Product product, string img, int stock, List<(string k, string v)> specs)>
            {
                (
                    new Product
                    {
                        Name = "Bosch Vero Café",
                        Slug = "bosch-vero-cafe",
                        Sku = "SE-MCH-001",
                        ShortDescription = "Compact fully automatic bean-to-cup coffee machine for executive cabins and boutique spaces. (Demo Pricing)",
                        Description = "Demo product entry for Bosch Vero Café automatic coffee machine. Ideal for executive lounges, boutique studios, and home espresso enthusiasts seeking consistent one-touch milk and espresso beverages. All pricing and sample specifications are editable from the admin dashboard.",
                        Features = "One-touch espresso, cappuccino, and latte macchiato\nIntegrated ceramic burr grinder\nRemovable brewing unit for easy cleaning\nIdeal for low-to-medium daily cup volume",
                        Price = 64990m,
                        OriginalPrice = 74990m,
                        DiscountPercentage = 13m,
                        ProductType = ProductType.Machine,
                        CategoryId = cats["coffee-machines"],
                        BrandId = brands["bosch"],
                        IsFeatured = true,
                        IsPopular = true,
                        SalesCount = 14,
                        IsDemoSample = true,
                        MetaTitle = "Bosch Vero Café Fully Automatic Coffee Machine | Samarth Enterprises",
                        MetaDescription = "Explore Bosch Vero Café bean-to-cup coffee machine with installation and AMC support in Mumbai, Navi Mumbai & Thane."
                    },
                    "/images/machine-bosch-vero.jpg",
                    12,
                    new()
                    {
                        ("Machine Type", "Fully Automatic Bean-to-Cup"),
                        ("Brewing Capacity", "Sample: ~30–40 cups/day (confirm per client datasheet)"),
                        ("Water Tank Capacity", "Sample: 1.7 L removable reservoir"),
                        ("Bean Hopper Capacity", "Sample: 270 g"),
                        ("Dimensions", "Sample: 385 x 280 x 479 mm"),
                        ("Power Consumption", "Sample: 1300 W"),
                        ("Warranty Information", "Configurable per official brand & Samarth AMC terms")
                    }
                ),
                (
                    new Product
                    {
                        Name = "Bosch Vero Barista 600",
                        Slug = "bosch-vero-barista-600",
                        Sku = "SE-MCH-002",
                        ShortDescription = "Dual-cup bean-to-cup barista system tailored for busy offices and premium hospitality suites. (Demo Pricing)",
                        Description = "Demo listing for Bosch Vero Barista 600 featuring intuitive display controls and dual-beverage dispensing. Backed by Samarth Enterprises installation, preventive servicing, and AMC options across Mumbai, Navi Mumbai, and Thane.",
                        Features = "Dual-cup simultaneous preparation\nCustomizable aroma & strength profiles\nAutomatic steam rinse system\nEligible for flexible rental & AMC plans",
                        Price = 112500m,
                        OriginalPrice = 128000m,
                        DiscountPercentage = 12m,
                        ProductType = ProductType.Machine,
                        CategoryId = cats["coffee-machines"],
                        BrandId = brands["vero"],
                        IsFeatured = true,
                        IsPopular = true,
                        SalesCount = 9,
                        IsDemoSample = true
                    },
                    "/images/cat-machines.jpg",
                    8,
                    new()
                    {
                        ("Machine Type", "Bean-to-Cup Automatic"),
                        ("Brewing Capacity", "Sample: ~50–80 cups/day"),
                        ("Water Tank Capacity", "Sample: 2.4 L"),
                        ("Bean Hopper Capacity", "Sample: 300 g"),
                        ("Dimensions", "Sample: 373 x 318 x 452 mm"),
                        ("Power Consumption", "Sample: 1500 W"),
                        ("Warranty Information", "Configurable per official brand & Samarth AMC terms")
                    }
                ),
                (
                    new Product
                    {
                        Name = "Godrej Ecostar Coffee Machine",
                        Slug = "godrej-ecostar-coffee-machine",
                        Sku = "SE-MCH-003",
                        ShortDescription = "High-efficiency commercial premix vending dispenser built for corporate offices and institutions. (Demo Pricing)",
                        Description = "Demo listing for Godrej Ecostar commercial beverage vending machine. Designed for high-throughput corporate pantries, co-working spaces, and institutional cafeterias using instant coffee and tea premixes.",
                        Features = "Multi-option hot beverage dispensing\nFast dispensing cycle for high footfall\nDigital cup counter & temperature control\nEasy-clean canisters & drip tray",
                        Price = 24990m,
                        OriginalPrice = 28500m,
                        DiscountPercentage = 12m,
                        ProductType = ProductType.Machine,
                        CategoryId = cats["coffee-machines"],
                        BrandId = brands["godrej-ecostar"],
                        IsFeatured = true,
                        IsPopular = true,
                        SalesCount = 22,
                        IsDemoSample = true
                    },
                    "/images/machine-godrej-ecostar.jpg",
                    18,
                    new()
                    {
                        ("Machine Type", "Commercial Premix Vending Dispenser"),
                        ("Brewing Capacity", "Sample: High-volume office dispensing"),
                        ("Water Tank Capacity", "Sample: Internal hot tank + bubble-top/line option"),
                        ("Bean Hopper Capacity", "N/A (Multi-canister premix system)"),
                        ("Dimensions", "Sample: Compact countertop footprint"),
                        ("Power Consumption", "Sample: 1800 W"),
                        ("Warranty Information", "Configurable per official brand & Samarth AMC terms")
                    }
                ),
                (
                    new Product
                    {
                        Name = "Casadio Espresso Machine",
                        Slug = "casadio-espresso-machine",
                        Sku = "SE-MCH-004",
                        ShortDescription = "Commercial Italian semi-automatic espresso machine crafted for specialty cafés and restaurants. (Demo Pricing)",
                        Description = "Demo listing for Casadio commercial espresso machine. Engineered for high-volume cafés, hotels, and restaurants requiring robust thermal stability, dual steam wands, and barista-grade espresso extraction.",
                        Features = "Commercial multi-group thermal system\nDual stainless steel steam wands\nProgrammable volumetric dosing\nProfessional barista installation & training available",
                        Price = 215000m,
                        OriginalPrice = 245000m,
                        DiscountPercentage = 12m,
                        ProductType = ProductType.Machine,
                        CategoryId = cats["coffee-machines"],
                        BrandId = brands["casadio"],
                        IsFeatured = true,
                        IsPopular = true,
                        SalesCount = 6,
                        IsDemoSample = true
                    },
                    "/images/machine-casadio-espresso.jpg",
                    4,
                    new()
                    {
                        ("Machine Type", "Semi-Automatic Commercial Espresso Machine"),
                        ("Brewing Capacity", "Sample: Commercial café duty"),
                        ("Water Tank Capacity", "Direct plumbed water line connection"),
                        ("Bean Hopper Capacity", "External commercial grinder paired"),
                        ("Dimensions", "Sample: Heavy-duty stainless steel chassis"),
                        ("Power Consumption", "Sample: 3300 W"),
                        ("Warranty Information", "Configurable per official brand & Samarth AMC terms")
                    }
                ),
                (
                    new Product
                    {
                        Name = "Premium Arabica Coffee Beans",
                        Slug = "premium-arabica-coffee-beans",
                        Sku = "SE-BNS-001",
                        ShortDescription = "100% single-origin medium-roast Arabica whole beans with balanced caramel and cocoa notes. (Demo Pricing)",
                        Description = "Demo product for Samarth Signature Premium Arabica Coffee Beans (1 kg pack). Roasted in small batches for bean-to-cup machines, pour-overs, and espresso extraction.",
                        Features = "100% selected Arabica beans\nMedium roast profile\nSuitable for automatic & espresso machines\n1 kg valve-sealed aroma pouch",
                        Price = 1150m,
                        OriginalPrice = 1350m,
                        DiscountPercentage = 15m,
                        ProductType = ProductType.Beans,
                        CategoryId = cats["coffee-beans"],
                        BrandId = brands["samarth-signature"],
                        IsFeatured = true,
                        IsPopular = true,
                        SalesCount = 48,
                        IsDemoSample = true
                    },
                    "/images/product-arabica-beans.jpg",
                    65,
                    new()
                    {
                        ("Roast Level", "Medium Roast"),
                        ("Pack Weight", "1 kg (Demo Pack)"),
                        ("Form", "Whole Coffee Beans"),
                        ("Recommended For", "Bean-to-Cup, Espresso, French Press")
                    }
                ),
                (
                    new Product
                    {
                        Name = "Premium Espresso Blend",
                        Slug = "premium-espresso-blend",
                        Sku = "SE-BNS-002",
                        ShortDescription = "Rich, full-bodied dark-medium espresso blend crafted for velvety crema and milk beverages. (Demo Pricing)",
                        Description = "Demo product for Samarth Signature Espresso Blend engineered for cafés and office baristas. Delivers thick crema and bold chocolate undertones that pair wonderfully with steamed milk.",
                        Features = "Rich hazelnut & dark chocolate finish\nDense golden crema extraction\nConsistent grind behavior for commercial grinders",
                        Price = 1090m,
                        OriginalPrice = 1250m,
                        DiscountPercentage = 13m,
                        ProductType = ProductType.Beans,
                        CategoryId = cats["coffee-beans"],
                        BrandId = brands["samarth-signature"],
                        IsFeatured = false,
                        IsPopular = true,
                        SalesCount = 39,
                        IsDemoSample = true
                    },
                    "/images/product-espresso-blend.jpg",
                    52,
                    new()
                    {
                        ("Roast Level", "Medium-Dark Roast"),
                        ("Pack Weight", "1 kg (Demo Pack)"),
                        ("Form", "Whole Coffee Beans"),
                        ("Recommended For", "Espresso Machines, Cappuccino & Latte")
                    }
                ),
                (
                    new Product
                    {
                        Name = "Filter Coffee Blend",
                        Slug = "filter-coffee-blend",
                        Sku = "SE-BNS-003",
                        ShortDescription = "Aromatic traditional roasted coffee blend balanced for authentic South Indian filter decoction. (Demo Pricing)",
                        Description = "Demo product for Samarth Signature Filter Coffee Blend. Freshly ground for traditional brass filters, commercial brewers, and hospitality breakfast service.",
                        Features = "Authentic rich decoction aroma\nIdeal coffee-to-milk balance\nFresh aroma-lock packaging",
                        Price = 690m,
                        OriginalPrice = 790m,
                        DiscountPercentage = 13m,
                        ProductType = ProductType.Beans,
                        CategoryId = cats["coffee-beans"],
                        BrandId = brands["samarth-signature"],
                        IsFeatured = false,
                        IsPopular = false,
                        SalesCount = 31,
                        IsDemoSample = true
                    },
                    "/images/cat-beans.jpg",
                    40,
                    new()
                    {
                        ("Roast Level", "Medium-Dark"),
                        ("Pack Weight", "500 g / 1 kg Options (Demo)"),
                        ("Form", "Fine Filter Grind"),
                        ("Recommended For", "Traditional Filter & Drip Brewers")
                    }
                ),
                (
                    new Product
                    {
                        Name = "Coffee Premix",
                        Slug = "coffee-premix",
                        Sku = "SE-PMX-001",
                        ShortDescription = "Classic 3-in-1 vending coffee premix formulated for offices, clinics, and commercial dispensers. (Demo Pricing)",
                        Description = "Demo listing for Samarth Signature Classic Coffee Premix (1 kg). Delivers consistent taste and smooth texture across all standard hot beverage vending machines.",
                        Features = "Consistent cup-to-cup taste\nFree-flowing powder for zero machine clogging\n1 kg commercial vending pack",
                        Price = 440m,
                        OriginalPrice = 500m,
                        DiscountPercentage = 12m,
                        ProductType = ProductType.Premix,
                        CategoryId = cats["coffee-premixes"],
                        BrandId = brands["samarth-signature"],
                        IsFeatured = true,
                        IsPopular = true,
                        SalesCount = 85,
                        IsDemoSample = true
                    },
                    "/images/product-espresso-blend.jpg",
                    120,
                    new()
                    {
                        ("Pack Size", "1 kg Pouch"),
                        ("Yield", "Sample: ~75–85 cups per kg"),
                        ("Compatibility", "All standard vending machines & manual hot water")
                    }
                ),
                (
                    new Product
                    {
                        Name = "Cappuccino Premix",
                        Slug = "cappuccino-premix",
                        Sku = "SE-PMX-002",
                        ShortDescription = "Creamy café-style frothy cappuccino premix for instant vending dispensers and offices. (Demo Pricing)",
                        Description = "Demo listing for Samarth Signature Cappuccino Premix. Creates a rich frothy layer in seconds from any standard commercial premix dispenser.",
                        Features = "Rich café-style foam\nBalanced coffee & dairy creamer blend\nEasy canister refill packaging",
                        Price = 520m,
                        OriginalPrice = 590m,
                        DiscountPercentage = 12m,
                        ProductType = ProductType.Premix,
                        CategoryId = cats["coffee-premixes"],
                        BrandId = brands["samarth-signature"],
                        IsFeatured = false,
                        IsPopular = true,
                        SalesCount = 60,
                        IsDemoSample = true
                    },
                    "/images/product-frother.jpg",
                    95,
                    new()
                    {
                        ("Pack Size", "1 kg Pouch"),
                        ("Yield", "Sample: ~65–75 cups per kg"),
                        ("Compatibility", "Commercial premix dispensers")
                    }
                ),
                (
                    new Product
                    {
                        Name = "Hot Chocolate Premix",
                        Slug = "hot-chocolate-premix",
                        Sku = "SE-PMX-003",
                        ShortDescription = "Velvety cocoa hot chocolate premix loved by cafés, hotels, and corporate lounges. (Demo Pricing)",
                        Description = "Demo listing for Samarth Signature Hot Chocolate Premix. Smooth cocoa richness suitable for vending machines and café counters.",
                        Features = "Rich Dutch-style cocoa flavor\nInstant dissolve with smooth mouthfeel\n1 kg commercial pack",
                        Price = 540m,
                        OriginalPrice = 620m,
                        DiscountPercentage = 13m,
                        ProductType = ProductType.Premix,
                        CategoryId = cats["coffee-premixes"],
                        BrandId = brands["samarth-signature"],
                        IsFeatured = false,
                        IsPopular = false,
                        SalesCount = 44,
                        IsDemoSample = true
                    },
                    "/images/product-espresso-blend.jpg",
                    70,
                    new()
                    {
                        ("Pack Size", "1 kg Pouch"),
                        ("Yield", "Sample: ~60–70 cups per kg"),
                        ("Compatibility", "Vending dispensers & hot milk")
                    }
                ),
                (
                    new Product
                    {
                        Name = "Commercial Coffee Grinder",
                        Slug = "coffee-grinder",
                        Sku = "SE-ACC-001",
                        ShortDescription = "Precision flat-burr coffee grinder with stepped grind adjustment for espresso and filter brewing. (Demo Pricing)",
                        Description = "Demo product for commercial flat-burr coffee grinder. Essential companion for semi-automatic espresso machines.",
                        Features = "Stepped micro-grind adjustment\nLow-retention stainless burrs\nHeavy-duty café motor",
                        Price = 28500m,
                        OriginalPrice = 32000m,
                        DiscountPercentage = 11m,
                        ProductType = ProductType.Accessory,
                        CategoryId = cats["accessories"],
                        BrandId = brands["casadio"],
                        IsFeatured = false,
                        IsPopular = false,
                        SalesCount = 7,
                        IsDemoSample = true
                    },
                    "/images/product-grinder.jpg",
                    9,
                    new()
                    {
                        ("Burr Type", "Sample: 64 mm Steel Flat Burrs"),
                        ("Hopper Capacity", "Sample: 1 kg")
                    }
                ),
                (
                    new Product
                    {
                        Name = "Barista Electric Milk Frother",
                        Slug = "milk-frother",
                        Sku = "SE-ACC-002",
                        ShortDescription = "Stainless steel electric milk frother for dense hot and cold micro-foam. (Demo Pricing)",
                        Description = "Demo listing for compact barista milk frother suited for executive pantries and home coffee bars.",
                        Features = "Hot & cold foam modes\nNon-stick easy-clean interior\nAuto shut-off safety",
                        Price = 3490m,
                        OriginalPrice = 4200m,
                        DiscountPercentage = 17m,
                        ProductType = ProductType.Accessory,
                        CategoryId = cats["accessories"],
                        BrandId = brands["samarth-signature"],
                        IsFeatured = false,
                        IsPopular = false,
                        SalesCount = 19,
                        IsDemoSample = true
                    },
                    "/images/product-frother.jpg",
                    25,
                    new()
                    {
                        ("Capacity", "Sample: 250 ml frothing"),
                        ("Material", "Brushed Stainless Steel")
                    }
                ),
                (
                    new Product
                    {
                        Name = "Artisan Ceramic Coffee Cups (Set of 6)",
                        Slug = "coffee-cups",
                        Sku = "SE-ACC-003",
                        ShortDescription = "Thick-walled stoneware espresso and cappuccino cups designed for temperature retention. (Demo Pricing)",
                        Description = "Demo listing for café-grade ceramic cappuccino cups and saucers in warm espresso-inspired finish.",
                        Features = "Set of 6 cups with matching saucers\nHeat-retaining thick stoneware\nDishwasher safe",
                        Price = 1850m,
                        OriginalPrice = 2200m,
                        DiscountPercentage = 16m,
                        ProductType = ProductType.Accessory,
                        CategoryId = cats["accessories"],
                        BrandId = brands["samarth-signature"],
                        IsFeatured = false,
                        IsPopular = false,
                        SalesCount = 24,
                        IsDemoSample = true
                    },
                    "/images/cat-cafe.jpg",
                    30,
                    new()
                    {
                        ("Capacity", "200 ml Cappuccino Size"),
                        ("Quantity", "Set of 6 Cups & Saucers")
                    }
                ),
                (
                    new Product
                    {
                        Name = "Coffee Machine Cleaning & Descaling Kit",
                        Slug = "coffee-machine-cleaning-products",
                        Sku = "SE-ACC-004",
                        ShortDescription = "Food-safe descaling solution, brew-group tablets, and milk-circuit cleaner. (Demo Pricing)",
                        Description = "Demo listing for Samarth Enterprises maintenance & cleaning care kit to extend coffee machine lifespan and preserve cup flavor.",
                        Features = "Descaling liquid + group head tablets\nMilk frother system cleaner\nRecommended monthly preventive care",
                        Price = 1290m,
                        OriginalPrice = 1550m,
                        DiscountPercentage = 17m,
                        ProductType = ProductType.Accessory,
                        CategoryId = cats["accessories"],
                        BrandId = brands["samarth-signature"],
                        IsFeatured = false,
                        IsPopular = false,
                        SalesCount = 34,
                        IsDemoSample = true
                    },
                    "/images/product-grinder.jpg",
                    45,
                    new()
                    {
                        ("Kit Contents", "Descaler, Group Tablets, Milk Cleaner"),
                        ("Usage", "Compatible with automatic & espresso machines")
                    }
                ),
                (
                    new Product
                    {
                        Name = "White Label Custom Roast & Packaging Pack",
                        Slug = "white-label-custom-coffee",
                        Sku = "SE-WL-001",
                        ShortDescription = "Launch your own coffee brand with custom blends, private label pouches, and wholesale fulfillment. (Demo Pricing)",
                        Description = "Demo showcase product for Samarth Enterprises White Label Coffee program. Ideal for hospitality brands, gyms, D2C startups, and corporate gifting looking for bespoke roasted coffee beans or premixes under their own brand identity.",
                        Features = "Custom blend formulation\nMatte/Kraft private label pouch options\nFlexible MOQ for emerging brands",
                        Price = 14999m,
                        OriginalPrice = 17500m,
                        DiscountPercentage = 14m,
                        ProductType = ProductType.WhiteLabel,
                        CategoryId = cats["white-label-coffee"],
                        BrandId = brands["samarth-signature"],
                        IsFeatured = false,
                        IsPopular = true,
                        SalesCount = 11,
                        IsDemoSample = true
                    },
                    "/images/product-arabica-beans.jpg",
                    50,
                    new()
                    {
                        ("Starter Lot", "Sample Demo Starter Pack (20 kg)"),
                        ("Packaging", "Custom printed valve pouches"),
                        ("Customization", "Roast profile, grind, & label artwork")
                    }
                )
            };

            foreach (var (product, img, stock, specs) in seedProducts)
            {
                db.Products.Add(product);
                db.ProductImages.Add(new ProductImage
                {
                    ProductId = product.Id,
                    ImageUrl = img,
                    AltText = product.Name,
                    IsPrimary = true,
                    DisplayOrder = 1
                });
                int order = 1;
                foreach (var (k, v) in specs)
                {
                    db.ProductSpecifications.Add(new ProductSpecification
                    {
                        ProductId = product.Id,
                        SpecKey = k,
                        SpecValue = v,
                        DisplayOrder = order++
                    });
                }
                var inv = new Inventory
                {
                    ProductId = product.Id,
                    StockQuantity = stock,
                    LowStockThreshold = 5,
                    WarehouseLocation = "Mumbai Hub"
                };
                db.Inventories.Add(inv);
                db.InventoryTransactions.Add(new InventoryTransaction
                {
                    InventoryId = inv.Id,
                    ProductId = product.Id,
                    TransactionType = InventoryTransactionType.Restock,
                    QuantityChange = stock,
                    PreviousQuantity = 0,
                    NewQuantity = stock,
                    Notes = "Initial demo seed inventory"
                });
            }
            await db.SaveChangesAsync();
        }

        // 6. Seed Rentals
        if (!await db.Rentals.AnyAsync())
        {
            var brands = await db.Brands.ToDictionaryAsync(b => b.Slug, b => b.Id);
            db.Rentals.AddRange(
                new Rental
                {
                    MachineName = "Bosch Vero Barista 600 – Corporate Rental",
                    Slug = "bosch-vero-barista-600-rental",
                    BrandId = brands["vero"],
                    CategoryName = "Bean-to-Cup Office Rental",
                    ImageUrl = "/images/cat-machines.jpg",
                    Description = "Ideal bean-to-cup rental solution for corporate offices, executive floors, and co-working lounges in Mumbai, Navi Mumbai & Thane. Includes scheduled preventive maintenance.",
                    Features = "Up to 80 cups/day • Fresh milk frothing • Installation & training included • Priority AMC support",
                    DailyRate = 950m,
                    WeeklyRate = 4500m,
                    MonthlyRate = 9500m,
                    CustomDurationNotes = "Custom quarterly & annual enterprise leases available",
                    SecurityDeposit = 15000m,
                    IsAvailable = true,
                    AvailableUnits = 5,
                    DisplayOrder = 1
                },
                new Rental
                {
                    MachineName = "Godrej Ecostar Vending Machine – Office Rental",
                    Slug = "godrej-ecostar-rental",
                    BrandId = brands["godrej-ecostar"],
                    CategoryName = "Commercial Premix Dispenser",
                    ImageUrl = "/images/machine-godrej-ecostar.jpg",
                    Description = "Cost-effective premix coffee and tea vending rental for high-footfall offices, clinics, and commercial spaces.",
                    Features = "4-option dispensing • Fast service • Consumable refill plans available • Zero hassle servicing",
                    DailyRate = 450m,
                    WeeklyRate = 1800m,
                    MonthlyRate = 3800m,
                    CustomDurationNotes = "Flexible cup-commitment & zero-deposit corporate plans available",
                    SecurityDeposit = 5000m,
                    IsAvailable = true,
                    AvailableUnits = 10,
                    DisplayOrder = 2
                },
                new Rental
                {
                    MachineName = "Casadio Commercial Espresso – Café & Event Rental",
                    Slug = "casadio-espresso-rental",
                    BrandId = brands["casadio"],
                    CategoryName = "Commercial Espresso Rental",
                    ImageUrl = "/images/machine-casadio-espresso.jpg",
                    Description = "Heavy-duty Italian espresso machine rental for pop-up cafés, hotels, restaurants, and corporate exhibitions.",
                    Features = "Dual steam wands • High-output boiler • Barista setup & calibration • On-call technical support",
                    DailyRate = 2800m,
                    WeeklyRate = 12000m,
                    MonthlyRate = 24000m,
                    CustomDurationNotes = "Event & long-term hospitality leasing options",
                    SecurityDeposit = 35000m,
                    IsAvailable = true,
                    AvailableUnits = 3,
                    DisplayOrder = 3
                },
                new Rental
                {
                    MachineName = "Bosch Vero Café – Studio & Boutique Rental",
                    Slug = "bosch-vero-cafe-rental",
                    BrandId = brands["bosch"],
                    CategoryName = "Compact Automatic Machine",
                    ImageUrl = "/images/machine-bosch-vero.jpg",
                    Description = "Sleek compact automatic machine perfect for design studios, showrooms, salons, and boutique client lounges.",
                    Features = "One-touch cappuccino & espresso • Quiet grinder • Compact footprint",
                    DailyRate = 750m,
                    WeeklyRate = 3200m,
                    MonthlyRate = 6800m,
                    CustomDurationNotes = "Monthly & 6-month flexible packages",
                    SecurityDeposit = 10000m,
                    IsAvailable = true,
                    AvailableUnits = 6,
                    DisplayOrder = 4
                }
            );
            await db.SaveChangesAsync();
        }

        // 7. Seed Services
        if (!await db.Services.AnyAsync())
        {
            db.Services.AddRange(
                new Service { Name = "Machine Installation", Slug = "machine-installation", ServiceType = ServiceType.Installation, ShortDescription = "Site inspection, plumbing/power setup, calibration, and staff training.", Description = "Complete onsite installation for commercial espresso, bean-to-cup, and premix machines across Mumbai, Navi Mumbai, and Thane.", StartingPrice = 1500m, DurationEstimate = "2–4 Hours", DisplayOrder = 1 },
                new Service { Name = "Machine Maintenance", Slug = "machine-maintenance", ServiceType = ServiceType.Maintenance, ShortDescription = "Deep descaling, gasket checks, grinder calibration, and hygiene sanitization.", Description = "Routine maintenance to keep beverage taste consistent and prevent costly downtime.", StartingPrice = 1200m, DurationEstimate = "1–2 Hours", DisplayOrder = 2 },
                new Service { Name = "Machine Repair", Slug = "machine-repair", ServiceType = ServiceType.Repair, ShortDescription = "Rapid diagnostics and genuine spare part replacement by trained technicians.", Description = "Breakdown repair service for Bosch, Vero, Casadio, Godrej Ecostar, and other commercial coffee systems.", StartingPrice = 950m, DurationEstimate = "Same / Next Day", DisplayOrder = 3 },
                new Service { Name = "Preventive Maintenance", Slug = "preventive-maintenance", ServiceType = ServiceType.PreventiveMaintenance, ShortDescription = "Scheduled quarterly inspections to detect wear before breakdowns occur.", Description = "Proactive boiler, pump, valve, and grinder health checks for commercial equipment.", StartingPrice = 1800m, DurationEstimate = "Quarterly", DisplayOrder = 4 },
                new Service { Name = "Annual Maintenance Contract (AMC)", Slug = "annual-maintenance-contract", ServiceType = ServiceType.AMC, ShortDescription = "Comprehensive & non-comprehensive yearly coverage with priority breakdown visits.", Description = "Worry-free annual protection with scheduled preventive visits and rapid technician dispatch.", StartingPrice = 8500m, DurationEstimate = "12 Months", DisplayOrder = 5 },
                new Service { Name = "Technical Support", Slug = "technical-support", ServiceType = ServiceType.TechnicalSupport, ShortDescription = "Phone, video, and onsite troubleshooting for operators and café baristas.", Description = "Dedicated operational guidance on dosing, cleaning cycles, and daily machine care.", StartingPrice = 500m, DurationEstimate = "Priority Desk", DisplayOrder = 6 }
            );
            await db.SaveChangesAsync();
        }

        // 8. Seed Banners, Website Content & Demo Testimonials
        if (!await db.Banners.AnyAsync())
        {
            db.Banners.AddRange(
                new Banner
                {
                    Title = "Your Perfect Coffee Experience Starts Here",
                    Subtitle = "Premium Coffee Machines, Quality Coffee Beans and Complete Café Solutions for Homes, Offices and Businesses.",
                    ImageUrl = "/images/hero-coffee.jpg",
                    CtaText = "Explore Products",
                    CtaLink = "/products",
                    SecondaryCtaText = "Enquire Now",
                    SecondaryCtaLink = "/contact",
                    Placement = BannerPlacement.Hero,
                    DisplayOrder = 1,
                    IsActive = true
                },
                new Banner
                {
                    Title = "Create Your Own Coffee Brand",
                    Subtitle = "Custom roast profiles, private label packaging, and bulk B2B supply tailored to your business.",
                    ImageUrl = "/images/product-arabica-beans.jpg",
                    CtaText = "Request a Quote",
                    CtaLink = "/white-label",
                    Placement = BannerPlacement.Promo,
                    DisplayOrder = 1,
                    IsActive = true
                }
            );
            await db.SaveChangesAsync();
        }

        if (!await db.WebsiteContents.AnyAsync())
        {
            var settingsJson = JsonSerializer.Serialize(new
            {
                businessName = "Samarth Enterprises",
                tagline = "Your Coffee Partner.",
                instagramHandle = "@samarthcoffee",
                primaryPhone = "+91 90829 93647",
                secondaryPhone = "+91 83569 13805",
                whatsAppNumber = "919082993647",
                email = "contact@samarthenterprises.in",
                address = "Mumbai, Navi Mumbai & Thane, Maharashtra, India",
                serviceLocations = "Mumbai, Navi Mumbai and Thane, India",
                codEnabled = true,
                taxPercentage = 18m,
                defaultShippingCharge = 250m,
                freeShippingThreshold = 5000m
            });

            db.WebsiteContents.AddRange(
                new WebsiteContent
                {
                    SectionKey = "site_settings",
                    Title = "Samarth Enterprises",
                    Subtitle = "Your Coffee Partner.",
                    Content = "Business contact details, social handles, and checkout settings configurable from Admin.",
                    MetadataJson = settingsJson
                },
                new WebsiteContent
                {
                    SectionKey = "hero",
                    Title = "Your Perfect Coffee Experience Starts Here",
                    Subtitle = "Premium Coffee Machines, Quality Coffee Beans and Complete Café Solutions for Homes, Offices and Businesses.",
                    Content = "Explore commercial espresso machines, automatic bean-to-cup systems, fresh roasted coffee beans, instant premixes, flexible rentals, and dedicated AMC service across Mumbai, Navi Mumbai, and Thane."
                },
                new WebsiteContent
                {
                    SectionKey = "about_us",
                    Title = "About Samarth Enterprises",
                    Subtitle = "Your Coffee Partner Across Mumbai, Navi Mumbai & Thane",
                    Content = "Samarth Enterprises delivers complete coffee ecosystems for homes, corporate offices, cafés, hotels, and restaurants. From selecting the right automatic or commercial espresso machine to supplying fresh coffee beans, vending premixes, white-label blends, flexible rentals, professional installation, and Annual Maintenance Contracts (AMC), we are committed to reliable quality and responsive technical care."
                },
                new WebsiteContent
                {
                    SectionKey = "footer",
                    Title = "Samarth Enterprises",
                    Subtitle = "Your Coffee Partner.",
                    Content = "Premium coffee machines, freshly roasted beans, commercial premixes, flexible machine rentals, white-label branding, and comprehensive AMC support serving Mumbai, Navi Mumbai, and Thane."
                },
                new WebsiteContent
                {
                    SectionKey = "privacy_policy",
                    Title = "Privacy Policy",
                    Subtitle = "Sample Policy Document (Editable in Admin CMS)",
                    Content = "Samarth Enterprises respects your privacy. Customer contact information, delivery addresses, and enquiry details collected through this platform are used solely to fulfill product orders, machine rentals, servicing requests, and customer support. Payment processing is handled via verified payment gateway integrations without storing sensitive card data on our servers."
                },
                new WebsiteContent
                {
                    SectionKey = "terms_conditions",
                    Title = "Terms & Conditions",
                    Subtitle = "Sample Policy Document (Editable in Admin CMS)",
                    Content = "All demo prices, product listings, and rental plans displayed during demonstration are sample commercial terms subject to final written confirmation from Samarth Enterprises. Equipment rentals and Annual Maintenance Contracts are governed by signed commercial service agreements."
                },
                new WebsiteContent
                {
                    SectionKey = "refund_policy",
                    Title = "Refund & Cancellation Policy",
                    Subtitle = "Sample Policy Document (Editable in Admin CMS)",
                    Content = "Orders may be cancelled prior to dispatch from your customer dashboard. For equipment and consumable returns, please raise a request with our support team within 48 hours of delivery with order details."
                },
                new WebsiteContent
                {
                    SectionKey = "shipping_policy",
                    Title = "Shipping & Installation Policy",
                    Subtitle = "Sample Policy Document (Editable in Admin CMS)",
                    Content = "Priority delivery and onsite machine installation are available across Mumbai, Navi Mumbai, and Thane. Pan-India courier shipping is available for coffee beans, premixes, and accessories."
                }
            );
            await db.SaveChangesAsync();
        }

        if (!await db.Testimonials.AnyAsync())
        {
            db.Testimonials.AddRange(
                new Testimonial
                {
                    AuthorName = "Demo Client – Corporate Workspace",
                    RoleOrBusiness = "Admin & Facilities Team (Sample Testimonial)",
                    City = "BKC, Mumbai",
                    Quote = "Demo testimonial: Having our office coffee machine on a monthly rental with scheduled preventive servicing keeps our team energized without maintenance worries.",
                    Rating = 5,
                    IsDemo = true,
                    IsActive = true,
                    DisplayOrder = 1
                },
                new Testimonial
                {
                    AuthorName = "Demo Client – Boutique Café",
                    RoleOrBusiness = "Café Founder (Sample Testimonial)",
                    City = "Vashi, Navi Mumbai",
                    Quote = "Demo testimonial: Consistent espresso beans and responsive technician visits helped us launch our café beverage menu smoothly.",
                    Rating = 5,
                    IsDemo = true,
                    IsActive = true,
                    DisplayOrder = 2
                },
                new Testimonial
                {
                    AuthorName = "Demo Client – Hospitality Partner",
                    RoleOrBusiness = "Operations Lead (Sample Testimonial)",
                    City = "Thane West",
                    Quote = "Demo testimonial: Samarth Enterprises handled equipment installation, staff training, and ongoing AMC support seamlessly.",
                    Rating = 5,
                    IsDemo = true,
                    IsActive = true,
                    DisplayOrder = 3
                }
            );
            await db.SaveChangesAsync();
        }

        // 9. Seed Coupons
        if (!await db.Coupons.AnyAsync())
        {
            db.Coupons.AddRange(
                new Coupon
                {
                    Code = "WELCOME10",
                    Description = "10% off on demo orders above ₹1,000 (max ₹2,000)",
                    DiscountType = DiscountType.Percentage,
                    DiscountValue = 10m,
                    MinimumOrderAmount = 1000m,
                    MaxDiscountAmount = 2000m,
                    UsageLimit = 500,
                    IsActive = true
                },
                new Coupon
                {
                    Code = "CAFE500",
                    Description = "Flat ₹500 off on orders above ₹5,000",
                    DiscountType = DiscountType.Fixed,
                    DiscountValue = 500m,
                    MinimumOrderAmount = 5000m,
                    UsageLimit = 200,
                    IsActive = true
                }
            );
            await db.SaveChangesAsync();
        }

        // 10. Seed Initial Demo Orders, Rentals, Service Requests, AMC & Enquiries for Live Dashboard Analytics
        if (!await db.Orders.AnyAsync())
        {
            var prods = await db.Products.Include(p => p.Images).ToListAsync();
            var bosch = prods.First(p => p.Slug == "bosch-vero-cafe");
            var arabica = prods.First(p => p.Slug == "premium-arabica-coffee-beans");
            var premix = prods.First(p => p.Slug == "coffee-premix");
            var ecostar = prods.First(p => p.Slug == "godrej-ecostar-coffee-machine");

            var now = DateTime.UtcNow;
            var demoOrders = new List<Order>
            {
                new Order
                {
                    OrderNumber = "SE-ORD-DEMO-1001",
                    CustomerId = demoCustomer.Id,
                    CustomerName = "Aarav Kulkarni",
                    CustomerEmail = "customer@samarthenterprises.in",
                    CustomerPhone = "+91 98201 00001",
                    ShippingAddress = "Suite 402, Business Plaza, Andheri East",
                    City = "Mumbai",
                    State = "Maharashtra",
                    Pincode = "400069",
                    Subtotal = 64990m,
                    DiscountAmount = 0m,
                    TaxAmount = 11698.20m,
                    ShippingCharge = 0m,
                    GrandTotal = 76688.20m,
                    PaymentMethod = PaymentMethod.COD,
                    PaymentStatus = PaymentStatus.Paid,
                    OrderStatus = OrderStatus.Delivered,
                    CreatedAt = now.AddMonths(-2),
                    Items = new List<OrderItem>
                    {
                        new OrderItem
                        {
                            ProductId = bosch.Id,
                            ProductName = bosch.Name,
                            ProductSku = bosch.Sku,
                            ProductImageUrl = bosch.Images.FirstOrDefault()?.ImageUrl,
                            Quantity = 1,
                            UnitPrice = bosch.Price,
                            TotalPrice = bosch.Price
                        }
                    }
                },
                new Order
                {
                    OrderNumber = "SE-ORD-DEMO-1002",
                    CustomerId = demoCustomer.Id,
                    CustomerName = "Aarav Kulkarni",
                    CustomerEmail = "customer@samarthenterprises.in",
                    CustomerPhone = "+91 98201 00001",
                    ShippingAddress = "Suite 402, Business Plaza, Andheri East",
                    City = "Mumbai",
                    State = "Maharashtra",
                    Pincode = "400069",
                    Subtotal = 5620m,
                    DiscountAmount = 500m,
                    TaxAmount = 921.60m,
                    ShippingCharge = 0m,
                    GrandTotal = 6041.60m,
                    CouponCode = "CAFE500",
                    PaymentMethod = PaymentMethod.COD,
                    PaymentStatus = PaymentStatus.Paid,
                    OrderStatus = OrderStatus.Delivered,
                    CreatedAt = now.AddMonths(-1),
                    Items = new List<OrderItem>
                    {
                        new OrderItem { ProductId = arabica.Id, ProductName = arabica.Name, ProductSku = arabica.Sku, ProductImageUrl = arabica.Images.FirstOrDefault()?.ImageUrl, Quantity = 3, UnitPrice = arabica.Price, TotalPrice = arabica.Price * 3 },
                        new OrderItem { ProductId = premix.Id, ProductName = premix.Name, ProductSku = premix.Sku, ProductImageUrl = premix.Images.FirstOrDefault()?.ImageUrl, Quantity = 5, UnitPrice = premix.Price, TotalPrice = premix.Price * 5 }
                    }
                },
                new Order
                {
                    OrderNumber = "SE-ORD-DEMO-1003",
                    CustomerId = demoCustomer.Id,
                    CustomerName = "Aarav Kulkarni",
                    CustomerEmail = "customer@samarthenterprises.in",
                    CustomerPhone = "+91 98201 00001",
                    ShippingAddress = "Unit 12, Technopark, Vashi",
                    City = "Navi Mumbai",
                    State = "Maharashtra",
                    Pincode = "400703",
                    Subtotal = 24990m,
                    DiscountAmount = 0m,
                    TaxAmount = 4498.20m,
                    ShippingCharge = 0m,
                    GrandTotal = 29488.20m,
                    PaymentMethod = PaymentMethod.COD,
                    PaymentStatus = PaymentStatus.Pending,
                    OrderStatus = OrderStatus.Pending,
                    CreatedAt = now.AddDays(-2),
                    Items = new List<OrderItem>
                    {
                        new OrderItem { ProductId = ecostar.Id, ProductName = ecostar.Name, ProductSku = ecostar.Sku, ProductImageUrl = ecostar.Images.FirstOrDefault()?.ImageUrl, Quantity = 1, UnitPrice = ecostar.Price, TotalPrice = ecostar.Price }
                    }
                }
            };

            foreach (var ord in demoOrders)
            {
                db.Orders.Add(ord);
                db.Payments.Add(new Payment
                {
                    OrderId = ord.Id,
                    PaymentMethod = ord.PaymentMethod,
                    Amount = ord.GrandTotal,
                    Status = ord.PaymentStatus,
                    PaidAt = ord.PaymentStatus == PaymentStatus.Paid ? ord.CreatedAt : null
                });
            }

            var rentalMachine = await db.Rentals.FirstAsync();
            db.RentalRequests.Add(new RentalRequest
            {
                RequestNumber = "SE-RNT-DEMO-101",
                RentalId = rentalMachine.Id,
                CustomerId = demoCustomer.Id,
                CustomerName = "Aarav Kulkarni",
                BusinessName = "Demo Hospitality Lounge",
                MobileNumber = "+91 98201 00001",
                Email = "customer@samarthenterprises.in",
                RentalDurationType = RentalDurationType.Monthly,
                DurationCount = 6,
                StartDate = now.AddDays(5),
                InstallationLocation = "Andheri East, Mumbai",
                City = "Mumbai",
                EstimatedAmount = rentalMachine.MonthlyRate * 6,
                Status = RentalRequestStatus.Active
            });

            db.ServiceRequests.Add(new ServiceRequest
            {
                TicketNumber = "SE-SRV-DEMO-201",
                CustomerId = demoCustomer.Id,
                CustomerName = "Aarav Kulkarni",
                MobileNumber = "+91 98201 00001",
                Email = "customer@samarthenterprises.in",
                MachineBrand = "Bosch",
                MachineModel = "Vero Café",
                SerialNumber = "DEMO-SN-8841",
                ServiceType = ServiceType.PreventiveMaintenance,
                IssueDescription = "Demo preventive maintenance and descaling check request.",
                Address = "Suite 402, Business Plaza, Andheri East",
                City = "Mumbai",
                PreferredServiceDate = now.AddDays(3),
                Status = ServiceRequestStatus.New
            });

            db.AMCContracts.Add(new AMCContract
            {
                ContractNumber = "SE-AMC-DEMO-301",
                CustomerId = demoCustomer.Id,
                CustomerName = "Aarav Kulkarni",
                BusinessName = "Demo Hospitality Lounge",
                ContactPhone = "+91 98201 00001",
                Email = "customer@samarthenterprises.in",
                MachineBrand = "Bosch",
                MachineModel = "Vero Café",
                SerialNumber = "DEMO-SN-8841",
                PlanName = "Comprehensive Quarterly Care AMC (Demo)",
                StartDate = now.AddMonths(-2),
                EndDate = now.AddMonths(10),
                ContractAmount = 12000m,
                VisitsIncluded = 4,
                VisitsCompleted = 1,
                Status = AMCStatus.Active
            });

            db.Enquiries.Add(new Enquiry
            {
                EnquiryNumber = "SE-ENQ-DEMO-401",
                EnquiryType = EnquiryType.General,
                Name = "Rohan Deshmukh (Demo Enquiry)",
                CompanyName = "Thane Tech Hub",
                Email = "demo.enquiry@example.com",
                Phone = "+91 98201 11223",
                City = "Thane",
                Subject = "Office Coffee Setup for 60 Employees",
                Message = "Looking for bean-to-cup rental options and monthly coffee bean supply.",
                Status = EnquiryStatus.New
            });

            db.WhiteLabelRequests.Add(new WhiteLabelRequest
            {
                RequestNumber = "SE-WL-DEMO-501",
                CompanyName = "Demo Artisan Roasters Co.",
                ContactPerson = "Meera Nair",
                MobileNumber = "+91 98201 44556",
                Email = "demo.whitelabel@example.com",
                ProductType = "Custom Espresso & Arabica Coffee Beans",
                ExpectedQuantity = "100 kg / month",
                PackagingRequirements = "250g & 1kg matte black valve pouches with custom label",
                AdditionalInformation = "Demo white label enquiry record.",
                Status = EnquiryStatus.New
            });

            db.Notifications.Add(new Notification
            {
                Title = "Welcome to Samarth Enterprises Admin",
                Message = "Demo database seeded with products, orders, rentals, AMC, and enquiries.",
                NotificationType = "System",
                TargetRole = "Admin"
            });

            await db.SaveChangesAsync();
        }
    }
}
