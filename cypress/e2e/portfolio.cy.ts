import artwork from "../fixtures/artwork";

describe("Gallery Component", () => {
  beforeEach(() => {
    cy.visit("/");
    cy.getDataCy("gallery").should("have.attr", "data-hydrated", "true");
  });

  it("renders the image grid with all images by default", () => {
    cy.getDataCy("gallery-grid")
      .children()
      .should("have.length", artwork.length);
  });

  it("filters images based on selected category", () => {
    const topics = ["all", "drawing", "painting", "digital"];
    // Initial state should be English
    cy.contains("Art of Ville Lähetkangas").should("be.visible");
    topics.forEach((topic) => {
      cy.contains("li", topic, { matchCase: false }).click();
      if (topic === "all") {
        cy.getDataCy("gallery-grid")
          .children()
          .should("have.length", artwork.length);
      } else {
        cy.getDataCy("gallery-grid")
          .children()
          .should(
            "have.length",
            artwork.filter((img) => img.category === topic).length
          );
      }
    });
  });

  it("scrolls to the top when a gallery filter is selected", () => {
    cy.scrollTo("bottom");
    cy.window().its("scrollY").should("be.gt", 0);

    cy.contains("li", "Drawing").click();

    cy.window().its("scrollY").should("eq", 0);
  });

  it("opens the modal when an image is clicked", () => {
    cy.getDataCy("gallery-grid").children().first().click();
    cy.getDataCy("modal").should("be.visible");
    cy.getDataCy("modal-image").should("be.visible");
  });

  it("closes the modal when close button is clicked", () => {
    cy.getDataCy("gallery-grid").children().first().click();
    cy.getDataCy("modal").should("be.visible");
    cy.getDataCy("modal-close").click();
    cy.getDataCy("modal").should("not.exist");
  });

  it("prevents scrolling when the modal is open", () => {
    cy.getDataCy("gallery-grid").children().first().click();
    cy.get("body").should("have.class", "no-scroll");
    cy.getDataCy("modal-close").click();
    cy.get("body").should("not.have.class", "no-scroll");
  });

  it("navigates between images in the modal", () => {
    cy.getDataCy("gallery-grid").children().first().click();
    cy.getDataCy("modal-image")
      .find("img")
      .should("have.attr", "data-cy", `modal-image-1`);
    cy.getDataCy("modal-next").click();
    cy.getDataCy("modal-image")
      .find("img")
      .should("have.attr", "data-cy", `modal-image-2`);
    cy.getDataCy("modal-prev").click();
    cy.getDataCy("modal-image")
      .find("img")
      .should("have.attr", "data-cy", `modal-image-1`);
  });
});
