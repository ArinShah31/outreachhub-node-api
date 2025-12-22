const { MongoClient } = require('mongodb');
const dotenv = require('dotenv');
const path = require('path');

// Load env from root
dotenv.config({ path: path.join(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI;

async function fixIndex() {
    const client = new MongoClient(MONGODB_URI);
    try {
        await client.connect();
        console.log('Connected to MongoDB');
        const db = client.db('outreachhub');
        const collection = db.collection('contacts');

        // 1. List existing indexes
        console.log('--- Current Indexes ---');
        const existingIndexes = await collection.indexes();
        existingIndexes.forEach(idx => console.log(`- ${idx.name}: ${JSON.stringify(idx.key)}`));

        // 2. Drop the problematic index if it exists
        const indexName = 'workspaceId_1_email_1';
        if (existingIndexes.find(idx => idx.name === indexName)) {
            console.log(`\nDropping index: ${indexName}...`);
            await collection.dropIndex(indexName);
            console.log('Index dropped.');
        } else {
            console.log(`\nIndex ${indexName} not found, skipping drop.`);
        }

        // 3. Create the new partial index
        console.log('\nCreating new partial index...');
        // Unique on email + workspaceId, BUT only if email exists and is a string
        await collection.createIndex(
            { workspaceId: 1, email: 1 },
            {
                unique: true,
                partialFilterExpression: { email: { $type: "string" } },
                name: 'workspaceId_1_email_1_partial'
            }
        );
        console.log('New partial index created.');

        // 4. Verify
        console.log('\n--- Updated Indexes ---');
        const updatedIndexes = await collection.indexes();
        updatedIndexes.forEach(idx => console.log(`- ${idx.name}: ${JSON.stringify(idx.key)}`));

        // Check if partialFilterExpression is present
        const newIndex = updatedIndexes.find(idx => idx.name === 'workspaceId_1_email_1_partial');
        if (newIndex && newIndex.partialFilterExpression) {
            console.log('\n✅ Verification Successful: Partial filter detected.');
        } else {
            console.error('\n⚠️ Verification Failed: Partial filter missing!');
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await client.close();
    }
}

fixIndex();
