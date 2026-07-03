const { chromium } = require('playwright');

(async () => {
    // Launch browser (headless: false so we can see it on video)
    const browser = await chromium.launch({ headless: false, slowMo: 600 }); 
    const context = await browser.newContext();
    const page = await context.newPage();

    // 1. Open Beeceptor & Create Endpoint
    const endpointName = `taruntej-callout-${Math.floor(Math.random() * 10000)}`;
    const endpointUrl = `https://beeceptor.com/console/${endpointName}`;
    
    console.log(`🌐 Navigating to Beeceptor: ${endpointUrl}`);
    await page.goto(endpointUrl);

    // 2. Configure HTTP Callout Rule
    console.log('⚙️ Navigating to Mock Rules...');
    await page.getByText('Mock Rules').click();
    
    console.log('⚙️ Creating Proxy/Callout Rule...');
    await page.getByText('Create Proxy or Callout').click();

    // Fill out the matching criteria
    await page.getByPlaceholder('e.g. /api/v1/users').fill('/trigger-event');
    
    // Select Asynchronous (Instant Mock Response) behavior
    await page.getByText('Instant Mock Response').click();

    // Define the external callout target (using a free echo API)
    await page.getByPlaceholder('https://api.example.com/webhook').fill('https://echo.free.beeceptor.com/sample');

    // Save the rule
    await page.getByRole('button', { name: /Save/i }).click();
    console.log('✅ Callout Rule Saved!');

    // 3. Trigger the API Call
    console.log('🚀 Triggering the API call to test the rule...');
    const apiUrl = `https://${endpointName}.free.beeceptor.com/trigger-event`;
    
    // Using Playwright's built-in API context to send a POST request
    const requestContext = await context.request;
    const response = await requestContext.post(apiUrl, {
        data: { user: 'Test', action: 'Initiate_Callout' }
    });
    
    console.log(`🟢 Original Request Status: ${response.status()}`);
    
    // 4. Clean Up Test Data
    console.log('🧹 Cleaning up rule...');
    await page.getByRole('button', { name: /Delete/i }).first().click();
    
    // Handle confirmation modal if it appears
    const confirmBtn = page.getByRole('button', { name: /Confirm|Yes|Delete/i });
    if (await confirmBtn.isVisible()) {
        await confirmBtn.click();
    }

    console.log('🎉 Automation complete. Clean up successful!');
    
    // 5. Video Demo Pause
    console.log('⏳ Pausing for 5 seconds for video demonstration...');
    await page.waitForTimeout(5000); 

    // Close the browser cleanly
    await browser.close();
})();