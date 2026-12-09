import { useState } from "react";
import SideFilter, { type SidebarFilters } from "./side-filter";

describe("<SideFilter />", () => {
	/* mock data to be passed to menu for testing */
	const defaultFilters: SidebarFilters = {
		query: "",
		location: "",
		majors: [],
		categories: [],
		datePosted: "All",
	};
	const mockProps = {
		page: "jobs" as const,
		locations: ["San Luis Obispo, CA", "San Francisco, CA", "Remote"],
		majors: [
			{ label: "Computer Science", count: 12 },
			{ label: "Software Engineering", count: 8 },
			{ label: "Mechanical Engineering", count: 5 },
			{ label: "Electrical Engineering", count: 4 },
			{ label: "Computer Engineering", count: 7 },
			{ label: "Industrial Engineering", count: 2 },
		],
		categories: [
			{ label: "Full-Time", count: 15 },
			{ label: "Internship", count: 10 },
			{ label: "Co-Op", count: 12 },
		],
		datePostedOptions: [
			{ label: "All", count: 25 },
			{ label: "Past 24 hours", count: 3 },
			{ label: "Past week", count: 12 },
		],
	};

	/* mounts mock data to the component and ensures the UI re-renders with user input */
	function StatefulSideFilter({
		initialFilters = defaultFilters,
		page = "jobs",
		onChangeSpy,
	}: {
		initialFilters?: SidebarFilters;
		page?: "events" | "jobs";
		onChangeSpy?: (filters: SidebarFilters) => void;
	}) {
		const [filters, setFilters] = useState<SidebarFilters>(initialFilters);

		const handleChange = (updated: SidebarFilters) => {
			setFilters(updated);
			onChangeSpy?.(updated);
		};

		return (
			<SideFilter
				{...mockProps}
				page={page}
				filters={filters}
				onChange={handleChange}
			/>
		);
	}

	it("renders job-specific content on Jobs page", () => {
		cy.mount(<StatefulSideFilter page="jobs" />);
		cy.contains("h2", "Search by Job Title").should("be.visible");
		cy.get('input[aria-label="Job title"]').should("be.visible");
		cy.contains("h2", "Job Type").should("be.visible");
	});

	it("renders event-specific content on Events page", () => {
		cy.mount(<StatefulSideFilter page="events" />);
		cy.contains("h2", "Search by Event").should("be.visible");
		cy.get('input[aria-label="Event title"]').should("be.visible");
		cy.contains("h2", "Opportunity Type").should("be.visible");
	});

	it("updates query and location filters", () => {
		const onChangeSpy = cy.stub().as("onChangeSpy");
		cy.mount(<StatefulSideFilter onChangeSpy={onChangeSpy} />);

		// user searches for a specific job title
		cy.get('input[aria-label="Job title"]').type("Software Engineer");
		cy.get("@onChangeSpy").should("have.been.calledWithMatch", {
			query: "Software Engineer",
		});

		// user selects a job location
		cy.get('select[aria-label="Choose location"]').select("Remote");
		cy.get("@onChangeSpy").should("have.been.calledWithMatch", {
			query: "Software Engineer",
			location: "Remote",
		});
	});

	it("expands and collapses majors list with Show More button", () => {
		cy.mount(<StatefulSideFilter />);

		// only the first 5 majors in the list are initially displayed
		cy.contains("Mechanical Engineering").should("be.visible");
		cy.contains("Industrial Engineering").should("not.exist");

		// verify the list updates when toggling the button
		cy.contains("button", "Show More").click();
		cy.contains("Industrial Engineering").should("be.visible");
		cy.contains("button", "Show Less").click();
		cy.contains("Industrial Engineering").should("not.exist");
	});

	it("selects a date posted option", () => {
		const onChangeSpy = cy.stub().as("onChangeSpy");
		cy.mount(<StatefulSideFilter onChangeSpy={onChangeSpy} />);

		cy.contains("label", "Past week")
			.find('input[type="radio"]')
			.check({ force: true });
		cy.get("@onChangeSpy").should("have.been.calledWithMatch", {
			datePosted: "Past week",
		});
	});

	it("toggles major and category checkboxes", () => {
		const onChangeSpy = cy.stub().as("onChangeSpy");
		cy.mount(<StatefulSideFilter onChangeSpy={onChangeSpy} />);

		cy.contains("label", "Computer Science")
			.find('input[type="checkbox"]')
			.check({ force: true });
		cy.get("@onChangeSpy").should("have.been.calledWithMatch", {
			majors: ["Computer Science"],
		});

		cy.contains("label", "Internship")
			.find('input[type="checkbox"]')
			.check({ force: true });
		cy.get("@onChangeSpy").should("have.been.calledWithMatch", {
			majors: ["Computer Science"],
			categories: ["Internship"],
		});

		cy.contains("label", "Computer Science")
			.find('input[type="checkbox"]')
			.uncheck({ force: true });
		cy.get("@onChangeSpy").should("have.been.calledWithMatch", {
			majors: [],
			categories: ["Internship"],
		});
	});

	it("resets filters when 'Clear sidebar filters' is clicked", () => {
		const onChangeSpy = cy.stub().as("onChangeSpy");
		cy.mount(
			<StatefulSideFilter
				initialFilters={{
					query: "Software Engineer",
					location: "San Luis Obispo, CA",
					majors: ["Computer Science"],
					categories: ["Internship"],
					datePosted: "Past week",
				}}
				onChangeSpy={onChangeSpy}
			/>
		);

		// clicking the Clear Filters button should make it disappear
		cy.contains("button", "Clear sidebar filters")
			.should("be.visible")
			.click();
		cy.get("@onChangeSpy").should("have.been.calledWith", defaultFilters);
		cy.contains("button", "Clear sidebar filters").should("not.exist");
	});

	it("displays empty fallback text when options arrays are empty", () => {
		cy.mount(
			<SideFilter
				{...mockProps}
				majors={[]}
				categories={[]}
				filters={defaultFilters}
				onChange={cy.stub()}
			/>
		);

		cy.contains("No options available yet.").should("be.visible");
	});
});
