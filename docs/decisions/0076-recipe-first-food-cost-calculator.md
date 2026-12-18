# Recipe-first food cost calculator

Date: 2026-12-18

Partially supersedes [decision 0075](0075-food-cost-calculator.md) on which calculation leads the page and on including recipe costing.

## Context

The owner supplied [FoodCost.in](https://foodcost.in/food-cost-calculator/) and directed a revision around its search intent. The page leads with ingredient quantities, purchase prices and yield for a serving or batch. Its formula and FAQ explain dish and period cost separately. The [batch example](https://foodcost.in/food-cost-calculator/?example=biryani), [Dinezy](https://dinezy.in/food-cost-calculator) and [Petpooja’s recipe calculator](https://blog.petpooja.com/free-tools/recipe-costing-calculator-free/) support the dish and batch workflow.

## Decision

- Keep the existing route and lead with an interactive recipe calculator for one plate or a batch. Calculate ingredient cost using purchase quantity, purchase price and usable yield. Divide by usable portions for batch recipes.
- Provide live ingredient, plate and percentage results. Keep optional direct costs separate, and label the balance after entered costs explicitly. A target percentage gives a suggested price based on ingredients, while the separate menu-pricing topic can cover broader pricing decisions.
- Keep the period calculation as a downstream section for actual inventory usage. Teach both formulas with original, illustrative examples and cite culinary training material.
- Keep data in the browser session and use RestaBee’s visual system.

## Rejected alternatives

- A period calculation as the lead tool leaves the dish and batch workflow unanswered.
- Competitor-specific account, delivery pricing and AI workflows do not serve the core calculation and require separate product scope.

## Consequences

The route can serve recipe-cost queries and explain the distinction from stock-based period reporting. Both tools need local calculator validation before release.
