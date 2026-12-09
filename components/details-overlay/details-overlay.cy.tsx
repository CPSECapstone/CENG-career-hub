import { useState } from "react";
import DetailsOverlay from "./details-overlay";

describe("<DetailsOverlay />", () => {
	// props that are passed to all tests
	const testProps = {
		title: "Test Event",
		type: "event",
	};

	// wrapper to test open/close functionality
	const TestWrapper = () => {
		const [open, setOpen] = useState(true);
		if (!open) return null;

		return <DetailsOverlay {...testProps} onClose={() => setOpen(false)} />;
	};

	it("calls onClose function when button is pushed", () => {
		const onCloseSpy = cy.stub().as("onCloseSpy");
		cy.mount(<DetailsOverlay {...testProps} onClose={onCloseSpy} />);

		// verify the component renders on the page
		cy.get('[data-cy="details-overlay"]').should("be.visible");
		cy.get('[data-cy="details-overlay"]').should(
			"contain.text",
			"Test Event"
		);

		// spy function should be called on click
		cy.get('[data-cy="details-overlay-btn"]').click();
		cy.get("@onCloseSpy").should("have.been.calledOnce");
	});

	it("closes on click", () => {
		cy.mount(<TestWrapper />);

		// verify the component renders
		cy.get('[data-cy="details-overlay"]').should("be.visible");
		cy.get('[data-cy="details-overlay-btn"]').click();

		// overlay should not be visible after button is clicked
		cy.get('[data-cy="details-overlay"]').should("not.exist");
	});

	it("closes by pressing escape", () => {
		// mount component
		cy.mount(<TestWrapper />);
		cy.get('[data-cy="details-overlay"]').should("be.visible");

		// press escape key
		cy.press(Cypress.Keyboard.Keys.ESC);

		// verify that overlay is not visible
		cy.get('[data-cy="details-overlay"]').should("not.exist");
	});

	it("calls onClose when clicking the backdrop or pressing escape", () => {
		const onCloseSpy = cy.stub().as("onCloseSpy");
		cy.mount(<DetailsOverlay {...testProps} onClose={onCloseSpy} />);

		// onClose should be called once for pressing escape key
		cy.press(Cypress.Keyboard.Keys.ESC);
		cy.get("@onCloseSpy").should("have.been.calledOnce");

		// onClose should be called again for clicking outside the overlay
		cy.get(".details-overlay-backdrop").click("topLeft");
		cy.get("@onCloseSpy").should("have.been.calledTwice");
	});
});
