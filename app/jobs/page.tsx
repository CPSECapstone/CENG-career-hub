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
			</div>
			<div className="events-content">
				<OpportunityListings page="jobs" />
			</div>
		</div>
	);
}
