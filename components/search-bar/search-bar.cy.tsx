import SearchBar from "./search-bar";

describe("<SearchBar />", () => {
	const testProps = {
		locations: ["San Luis Obispo", "Cal Poly", "Remote"],
		categories: ["club event", "career fair", "networking event"],
	};

	it("dropdown menu opens when clicked", () => {
		cy.mount(<SearchBar {...testProps} />);

		// click on the dropdown menu
		cy.get('[data-cy="location-dropdown"]').click();

		// verify the data in the dropdown options
		cy.get('[data-cy="locations"]').should("contain.text", "San Luis Obispo");

		cy.get('[data-cy="category-dropdown"]').click();
		cy.get('[data-cy="categories"]').should("contain.text", "club event");
	});
});
