import OpportunityListings from "@/components/opportunity-listings/opportunity-listings";
import Navbar from "@/components/navbar/navbar";

export default function Events() {
	return (
		<div>
			<div className="cover-photo">
				<Navbar />
				<div className="page-header">
					<h1>Events</h1>
				</div>
			</div>
			<div className="events-content">
				<OpportunityListings page="events" />
			</div>
		</div>
	);
}
