import OpportunityListings from "@/components/opportunity-listings/opportunity-listings";
import Navbar from "@/components/navbar/navbar";

export default function Jobs() {
	return (
		<div>
			<div className="cover-photo">
				<Navbar />
				<div className="page-header">
					<h1>Jobs</h1>
				</div>
				<div>Search Bar go here</div>
			</div>
			<div className="events-content">
				<p>Side Filter go here</p>
				<OpportunityListings page="jobs" />
			</div>
		</div>
	);
}
