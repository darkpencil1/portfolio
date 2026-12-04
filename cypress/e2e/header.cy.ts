describe("Header Component", () => {
  beforeEach(() => {
    // Visit the homepage before each test
    cy.visit("/");
  });

  it("should display a home title link with the default colors", () => {
    cy.getDataCy("header-title")
      .should("have.attr", "href", "/")
      .should("have.css", "background-color", "rgb(65, 84, 255)")
      .should("have.css", "cursor", "pointer");
    cy.get("header h3")
      .should("be.visible")
      .should("have.css", "color", "rgb(251, 251, 251)");
    cy.getDataCy("nav__logo").should("not.exist");
  });

  it("should navigate home when the title is clicked", () => {
    cy.visit("/about");
    cy.getDataCy("header-title").click();
    cy.url().should("eq", "http://localhost:3000/");
  });

  context("Mobile menu", () => {
    beforeEach(() => {
      // Simulate a mobile screen by setting the viewport size
      cy.viewport("iphone-6"); // Or you can use a custom size
    });

    it("should show the hamburger icon on mobile", () => {
      // Check if the hamburger icon is visible
      cy.getDataCy("nav__toggleImg").should("be.visible");
    });

    it("should toggle the mobile menu when the hamburger icon is clicked", () => {
      // Click to open the menu
      cy.getDataCy("nav__toggleImg").click();

      // Check that the menu opens (check for the first mobile link, for example)
      cy.getDataCy("mobileLink").first().should("be.visible");
      cy.getDataCy("header-title").should(
        "have.css",
        "border-bottom-left-radius",
        "0px",
      );

      // Click to close the menu
      cy.getDataCy("nav__toggleImg").click();

      cy.getDataCy("mobileLink").should("have.length", 0);
      cy.getDataCy("header-title").should(
        "not.have.css",
        "border-bottom-left-radius",
        "0px",
      );
    });

    it("closes the menu without activating the page underneath", () => {
      cy.getDataCy("nav__toggleImg").click();

      cy.getDataCy("gallery-grid")
        .children()
        .first()
        .then(($card) => {
          const bounds = $card[0].getBoundingClientRect();
          cy.getDataCy("mobile-menu-backdrop").click(
            bounds.left + bounds.width / 2,
            bounds.top + bounds.height / 2,
          );
        });

      cy.getDataCy("mobileLink").should("not.exist");
      cy.getDataCy("modal").should("not.exist");
    });

    it("should navigate to the correct page when a mobile link is clicked", () => {
      // Open the mobile menu
      cy.getDataCy("nav__toggleImg").click();

      // Click the 'About' link
      cy.contains("About").click();

      // Assert that the URL changes to the 'About' page
      cy.url().should("include", "/about");
    });
  });

  context("Desktop menu", () => {
    beforeEach(() => {
      // Set a larger viewport for desktop testing
      cy.viewport(1280, 720);
    });

    it("should display navigation links correctly on desktop", () => {
      // Ensure the navigation links are visible
      cy.getDataCy("desktopLink").should("have.length", 4); // Check there are 4 items

      // Assert that each link is present
      cy.contains("Artwork").should("be.visible");
      cy.contains("About").should("be.visible");
      cy.contains("Contact").should("be.visible");
      cy.contains("Shop").should("be.visible");
    });

    it("should navigate to the correct page when a desktop link is clicked", () => {
      // Click the 'Contact' link
      cy.contains("Contact").click();

      // Assert that the URL changes to the 'Contact' page
      cy.url().should("include", "/contact");
    });

    it("should reset scroll position after navigating to another page", () => {
      cy.scrollTo("bottom");
      cy.window().its("scrollY").should("be.gt", 0);

      cy.contains("About").click();

      cy.url().should("include", "/about");
      cy.window().its("scrollY").should("eq", 0);
    });
  });

  context("Responsive behavior", () => {
    it("keeps the title and hamburger aligned at iPhone 15 width", () => {
      cy.viewport(393, 852);

      cy.get("header h3").should("be.visible");
      cy.getDataCy("nav__toggleImg").should("be.visible");

      cy.get("header > div:first-child").then(($container) => {
        const containerRect = $container[0].getBoundingClientRect();
        const containerCenter = containerRect.top + containerRect.height / 2;

        cy.getDataCy("nav__toggleImg").then(($toggle) => {
          const toggleRect = $toggle[0].getBoundingClientRect();
          const toggleCenter = toggleRect.top + toggleRect.height / 2;
          expect(toggleCenter).to.be.closeTo(containerCenter, 1);
        });
      });
    });

    it("should adapt to mobile view when the screen width is smaller", () => {
      // Resize the window to mobile size
      cy.viewport(480, 800);

      // Check that the hamburger menu is visible in mobile view
      cy.getDataCy("nav__toggleImg").should("be.visible");
    });

    it("should adapt to desktop view when the screen width is larger", () => {
      // Resize the window to desktop size
      cy.viewport(1280, 720);

      // Ensure the desktop navigation links are visible and the hamburger is hidden
      cy.getDataCy("desktopLink").should("have.length", 4);
      cy.getDataCy("nav__toggleImg").should("not.exist");
    });
  });
});
