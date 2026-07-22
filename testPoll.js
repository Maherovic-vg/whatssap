const { getAggregateVotesInPollMessage } = require('@whiskeysockets/baileys');

const fakeCreationMsg = {
    pollCreationMessage: {
        name: "Test",
        options: [{ optionName: "Option 1" }]
    }
};

// pollUpdates contains the vote
// Wait, to test it we'd need to mock the protobuf which is complicated.
console.log("Baileys imported");
