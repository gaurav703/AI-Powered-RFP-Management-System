/**
 * MOCK AI SERVICE - For testing without API keys
 * This provides pre-defined responses for RFP parsing, vendor response parsing, and proposal comparison
 */

/**
 * Parse natural language RFP description into structured data (MOCK)
 */
export async function parseRFPFromNaturalLanguage(description) {
    console.log('🎭 Using MOCK AI for RFP parsing');

    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Extract basic info from description
    const budgetMatch = description.match(/budget.*?(\d+[,\d]*)/i);
    const budget = budgetMatch ? parseInt(budgetMatch[1].replace(/,/g, '')) : null;

    const daysMatch = description.match(/(\d+)\s*days?/i);
    const deadline = daysMatch ? `${daysMatch[1]} days from now` : null;

    // Generate mock structured data
    return {
        title: "Office Equipment Procurement",
        items: [
            {
                name: "Laptops",
                quantity: 10,
                specifications: "16GB RAM, suitable for office work"
            },
            {
                name: "Monitors",
                quantity: 10,
                specifications: "27-inch, Full HD display"
            }
        ],
        budget: budget,
        deadline: null,
        paymentTerms: "Net 30",
        warrantyRequirements: "Minimum 1 year warranty",
        specialRequirements: "Delivery to office location required"
    };
}

/**
 * Parse vendor response email into structured proposal data (MOCK)
 */
export async function parseVendorResponse(emailBody, vendorName = 'Unknown Vendor') {
    console.log(`🎭 Using MOCK AI for vendor response parsing - ${vendorName}`);

    await new Promise(resolve => setTimeout(resolve, 800));

    // Extract price if mentioned
    const priceMatch = emailBody.match(/total.*?(\d+[,\d]*)/i) || emailBody.match(/\$(\d+[,\d]*)/);
    const totalPrice = priceMatch ? parseInt(priceMatch[1].replace(/,/g, '')) : 20000 + Math.floor(Math.random() * 10000);

    return {
        totalPrice: totalPrice,
        itemBreakdown: [
            {
                item: "Laptops",
                price: Math.floor(totalPrice * 0.7),
                quantity: 10
            },
            {
                item: "Monitors",
                price: Math.floor(totalPrice * 0.3),
                quantity: 10
            }
        ],
        deliveryTime: "20-25 business days",
        paymentTerms: "Net 30",
        warranty: "1 year standard warranty",
        additionalConditions: "Free shipping included",
        summary: `${vendorName} offers competitive pricing with standard warranty and delivery terms.`
    };
}

/**
 * Compare multiple proposals and generate recommendations (MOCK)
 */
export async function compareProposals(rfp, proposals) {
    console.log('🎭 Using MOCK AI for proposal comparison');

    await new Promise(resolve => setTimeout(resolve, 1200));

    // Generate scores based on price
    const scores = proposals.map(p => {
        const priceScore = p.totalPrice ? Math.max(0, 100 - ((p.totalPrice - 20000) / 500)) : 70;
        return {
            vendorId: p.vendorId,
            vendorName: p.vendor.name,
            score: Math.min(100, Math.max(0, Math.round(priceScore))),
            breakdown: {
                price: Math.round(priceScore * 0.4),
                delivery: 20,
                terms: 20,
                completeness: 20
            }
        };
    });

    // Find best vendor
    const bestProposal = scores.reduce((best, current) =>
        current.score > best.score ? current : best
    );

    // Generate pros and cons
    const prosAndCons = proposals.map(p => ({
        vendorId: p.vendorId,
        vendorName: p.vendor.name,
        pros: [
            "Competitive pricing",
            "Standard warranty included",
            "Reliable delivery timeline"
        ],
        cons: [
            p.totalPrice > 25000 ? "Higher than budget" : "Within budget range",
            "Standard terms only"
        ]
    }));

    return {
        scores: scores,
        comparison: `Analysis of ${proposals.length} vendor proposals shows varying price points ranging from $${Math.min(...proposals.map(p => p.totalPrice))} to $${Math.max(...proposals.map(p => p.totalPrice))}. All vendors meet basic requirements with standard warranty and delivery terms.`,
        recommendation: {
            vendorId: bestProposal.vendorId,
            vendorName: bestProposal.vendorName,
            reasoning: `${bestProposal.vendorName} offers the best overall value with a score of ${bestProposal.score}/100. Their pricing is competitive and they meet all RFP requirements including delivery timeline and warranty terms.`
        },
        prosAndCons: prosAndCons
    };
}
