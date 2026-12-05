import artwork from "../fixtures/artwork";

describe("Gallery Component", () => {
  beforeEach(() => {
    cy.visit("/");
    cy.getDataCy("gallery").should("have.attr", "data-hydrated", "true");
  });

  it("renders the image grid with all images by default", () => {
    cy.getDataCy("gallery-grid")
      .children()
      .should(($cards) => {
        expect($cards.length).to.be.at.least(artwork.length);
      });

    artwork.forEach(({ id }) => {
      cy.getDataCy("gallery-grid")
        .find(`[data-artwork-id="${id}"]`)
        .should("exist");
    });
  });

  it("filters images based on selected category", () => {
    const topics = ["all", "drawing", "painting", "digital"];
    // Initial state should be English
    cy.contains("Art of Ville Lähetkangas").should("be.visible");
    topics.forEach((topic) => {
      cy.contains("li", topic, { matchCase: false }).click();
      const expectedArtwork =
        topic === "all"
          ? artwork
          : artwork.filter((img) => img.category === topic);

      cy.getDataCy("gallery-grid")
        .children()
        .should(($cards) => {
          expect($cards.length).to.be.at.least(expectedArtwork.length);
          if (topic !== "all") {
            $cards.each((_, card) => {
              expect(card).to.have.attr("data-category", topic);
            });
          }
        });

      expectedArtwork.forEach(({ id }) => {
        cy.getDataCy("gallery-grid")
          .find(`[data-artwork-id="${id}"]`)
          .should("exist");
      });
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
    cy.getDataCy("modal-image").should("have.css", "cursor", "default");
  });

  it("closes the modal when close button is clicked", () => {
    cy.getDataCy("gallery-grid").children().first().click();
    cy.getDataCy("modal").should("be.visible");
    cy.getDataCy("modal-close").click();
    cy.getDataCy("modal").should("not.exist");
  });

  it("closes the modal on backdrop clicks but not image or control clicks", () => {
    cy.getDataCy("gallery-grid").children().first().click();

    cy.getDataCy("modal-image-1").click();
    cy.getDataCy("modal").should("exist");

    cy.getDataCy("modal-controls").click(5, 5);
    cy.getDataCy("modal").should("exist");

    cy.getDataCy("modal").click(5, 5);
    cy.getDataCy("modal").should("not.exist");
  });

  it("closes when clicking in the empty area around a contained image", () => {
    cy.getDataCy("gallery-grid").children().first().click();

    cy.getDataCy("modal-image-1").should(($image) => {
      expect(($image[0] as HTMLImageElement).naturalWidth).to.be.gt(0);
    });
    cy.getDataCy("modal-image-1").then(($image) => {
      const image = $image[0] as HTMLImageElement;
      const bounds = image.getBoundingClientRect();
      const scale = Math.min(
        bounds.width / image.naturalWidth,
        bounds.height / image.naturalHeight,
      );
      const renderedWidth = image.naturalWidth * scale;
      const renderedHeight = image.naturalHeight * scale;
      const x =
        renderedWidth < bounds.width
          ? bounds.left + 2
          : bounds.left + bounds.width / 2;
      const y =
        renderedHeight < bounds.height
          ? bounds.top + 2
          : bounds.top + bounds.height / 2;

      cy.getDataCy("modal").click(x, y);
    });

    cy.getDataCy("modal").should("not.exist");
  });

  it("prevents scrolling when the modal is open", () => {
    cy.getDataCy("gallery-grid").children().first().click();
    cy.get("body").should("have.class", "no-scroll");
    cy.getDataCy("modal-close").click();
    cy.get("body").should("not.have.class", "no-scroll");
  });

  it("shows swipe guidance on tablet and navigation arrows on desktop", () => {
    cy.viewport(768, 1024);
    cy.getDataCy("gallery-grid").children().first().click();
    cy.getDataCy("modal-controls")
      .should("contain.text", "Swipe to navigate")
      .and("have.css", "height", "76px");
    cy.contains("Swipe to navigate").should("be.visible");
    cy.getDataCy("modal-prev").should("not.be.visible");
    cy.getDataCy("modal-next").should("not.be.visible");
    cy.getDataCy("modal-controls").then(($controls) => {
      const controlsRight = $controls[0].getBoundingClientRect().right;
      cy.getDataCy("modal-close").then(($close) => {
        const closeRight = $close[0].getBoundingClientRect().right;
        expect(controlsRight - closeRight).to.be.closeTo(12, 1);
      });
    });

    cy.viewport(1280, 720);
    cy.contains("Swipe to navigate").should("not.be.visible");
    cy.getDataCy("modal-next").should("be.visible").click();
    cy.getDataCy("modal-image-2").should("exist");
    cy.getDataCy("modal-prev").should("be.visible").click();
    cy.getDataCy("modal-image-1").should("exist");
  });

  it("tracks the image while swiping to navigate", () => {
    cy.getDataCy("gallery-grid").children().first().click();

    cy.getDataCy("modal-image").then(($frame) => {
      const frame = $frame[0];
      const sendPointer = (
        type: string,
        clientX: number,
        clientY: number,
      ) => {
        frame.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            pointerId: 1,
            pointerType: "touch",
            clientX,
            clientY,
          }),
        );
      };

      cy.then(() => sendPointer("pointerdown", 300, 200));
      cy.then(() => sendPointer("pointermove", 220, 200));
      cy.getDataCy("modal-image-1")
        .should("have.css", "transform")
        .and("match", /^matrix\(1, 0, 0, 1, -80, 0\)$/);

      cy.then(() => {
        sendPointer("pointermove", 100, 200);
        sendPointer("pointerup", 100, 200);
      });
      cy.getDataCy("modal-image-2").should("exist");
    });
  });

  it("limits vertical image movement to the available margins", () => {
    cy.getDataCy("gallery-grid")
      .children()
      .then(($cards) => {
        const landscapeCard = $cards.toArray().find((card) => {
          const image = card.querySelector("img");
          return (
            image !== null &&
            Number(image.getAttribute("width")) >
              Number(image.getAttribute("height"))
          );
        });
        expect(landscapeCard).to.exist;
        cy.wrap(landscapeCard).click();
      });

    cy.getDataCy("modal-image")
      .find("img")
      .should(($image) => {
        expect(($image[0] as HTMLImageElement).naturalWidth).to.be.gt(0);
      });
    cy.getDataCy("modal-image").then(($frame) => {
      const frame = $frame[0];
      const image = frame.querySelector("img") as HTMLImageElement | null;
      if (!image) {
        throw new Error("Modal image element was not found");
      }
      const frameBounds = frame.getBoundingClientRect();
      const renderedHeight = Math.min(
        frameBounds.height,
        (frameBounds.width * image.naturalHeight) / image.naturalWidth,
      );
      const verticalMargin = (frameBounds.height - renderedHeight) / 2;
      const maxDrag = Math.min(12, verticalMargin);
      const sendPointer = (type: string, clientY: number) => {
        frame.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            pointerId: 1,
            pointerType: "touch",
            clientX: 200,
            clientY,
          }),
        );
      };

      cy.then(() => sendPointer("pointerdown", 100));
      cy.then(() => sendPointer("pointermove", 130));
      cy.getDataCy("modal-image")
        .find("img")
        .should(($image) => {
          const verticalOffset = new DOMMatrix(
            getComputedStyle($image[0]).transform,
          ).m42;
          expect(verticalOffset).to.be.closeTo(maxDrag, 1);
          const contentTop = frameBounds.top + verticalMargin + verticalOffset;
          expect(contentTop).to.be.at.least(frameBounds.top - 1);
          expect(contentTop + renderedHeight).to.be.at.most(
            frameBounds.bottom + 1,
          );
        });
      cy.then(() => sendPointer("pointerup", 130));
    });
  });

  it("zooms the modal image with a two-finger pinch", () => {
    cy.getDataCy("gallery-grid").children().first().click();

    cy.getDataCy("modal-image").then(($frame) => {
      const frame = $frame[0];
      const sendPointer = (
        type: string,
        pointerId: number,
        clientX: number,
        clientY: number,
      ) => {
        frame.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            pointerId,
            pointerType: "touch",
            clientX,
            clientY,
          }),
        );
      };

      sendPointer("pointerdown", 1, 100, 100);
      sendPointer("pointerdown", 2, 200, 100);
      sendPointer("pointermove", 2, 300, 100);

      cy.getDataCy("modal-image-1")
        .should("have.css", "transform")
        .and("match", /^matrix\(2, 0, 0, 2,/);

      cy.then(() => {
        sendPointer("pointerup", 1, 100, 100);
        sendPointer("pointerup", 2, 300, 100);
        sendPointer("pointerdown", 1, 200, 200);
        sendPointer("pointerup", 1, 200, 200);
        sendPointer("pointerdown", 1, 200, 200);
        sendPointer("pointerup", 1, 200, 200);
      });
      cy.getDataCy("modal-image-1")
        .should("have.css", "transform")
        .and("match", /^matrix\(1, 0, 0, 1, 0, 0\)$/);
    });
  });
});
