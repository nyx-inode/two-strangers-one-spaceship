// SD-14 Phase 1: the authored bank of 50 redeemable favours. Pure data, no DOM, not yet wired into the game.
// Titles and descriptions are the user's wording (British spelling; the Golden Ticket keeps "favor"). Editing the bank later must bump
// BANK_VERSION; the assignment is versioned against it (see reward_assignment.js and docs/ELYSIUM_TREASURE_REWARDS.md).
export const BANK_VERSION = 1;
export const CATEGORIES = Object.freeze(['romantic', 'virtual', 'playful', 'thoughtful', 'silly']);
export const GOLDEN_TICKET_ART = 'assets/Artwork relics/ElysiumTicket.png';
const ANYTIME = Object.freeze({ kind: 'anytime' });
const NONE = Object.freeze({ kind: 'none' });
const r = (id, category, title, description, extra = {}) => Object.freeze({
  id, title, description, category,
  validity: ANYTIME, fulfilment: NONE, ...extra,
});
export const REWARDS = Object.freeze([
  // A. Romantic
  r('01', 'romantic', 'The Confession Pass', "Entitles you to one free confession from your love interest. Something they've never quite found the moment to tell you. No excuses."),
  r('02', 'romantic', 'Love Letter Delivery', 'A handwritten note, photographed and sent to you right away. No copying romantic quotes from Google.', { fulfilment: Object.freeze({ kind: 'prompt' }) }),
  r('03', 'romantic', 'The Five Reasons', 'Your copilot tells you five specific things they adore about you. Generic answers are unacceptable.'),
  r('04', 'romantic', 'Pocket-Sized Poetry', 'One original poem written especially for you. Literary talent is optional. Effort is not.'),
  r('05', 'romantic', 'Good Morning VIP', 'Receive a personalised good morning voice note tomorrow. Bonus points for the sleepy voice.', { fulfilment: Object.freeze({ kind: 'morning_after' }) }),
  r('06', 'romantic', 'The Bedtime Broadcast', 'One personal goodnight voice message to listen to before falling asleep.'),
  r('07', 'romantic', 'Digital Flower Delivery', 'Your copilot finds or photographs a flower that reminds them of you and explains why.'),
  r('08', 'romantic', 'The Memory Keeper', "Hear your copilot's favourite memory of the two of you, told in unnecessarily lovely detail."),
  r('09', 'romantic', 'The Nickname Licence', 'Invent a new affectionate nickname for your copilot. Valid for seven days, subject to reasonable protest.', { fulfilment: Object.freeze({ kind: 'active_for_days', value: 7 }) }),
  r('10', 'romantic', 'Future Us', "Your copilot describes their idea of a perfect future day spent with you, from waking up to falling asleep."),
  // B. Virtual
  r('11', 'virtual', 'Netflix Royalty Pass', "Congratulations! You've unlocked one Netflix party pass and show pick. Full control over what to watch and snack syncing. Your copilot has temporarily lost their voting privileges.", { validity: Object.freeze({ kind: 'within_days_of_discovery', days: 30 }) }),
  r('12', 'virtual', 'Date Night Dictator', 'You get to plan the next virtual or in-person date. Your copilot handles the enthusiasm.'),
  r('13', 'virtual', 'The DJ Takeover', 'Full control of the shared playlist for your next call, date or road trip.'),
  r('14', 'virtual', 'Gaming Partner Summons', 'One gaming session of your choice with your copilot. Terrible gaming skills are not an excuse.'),
  r('15', 'virtual', 'Dinner Across the Universe', 'Arrange a virtual dinner date where both of you order or prepare something similar.'),
  r('16', 'virtual', 'The Movie Marathon', "Pick up to three movies for your next movie marathon together. Complaints may be submitted to the ship's imaginary complaints department."),
  r('17', 'virtual', 'Surprise Date Ticket', 'Your copilot plans a surprise date within the next 30 days. You only need to show up.', { fulfilment: Object.freeze({ kind: 'within_days', value: 30 }) }),
  r('18', 'virtual', 'The YouTube Rabbit Hole', 'Thirty minutes of watching ridiculous videos selected entirely by you.'),
  r('19', 'virtual', 'Karaoke Immunity', 'Request one song performed by your copilot. Musical quality is irrelevant to redemption.'),
  r('20', 'virtual', 'Breakfast Together', 'One breakfast date, either in person or over a video call. Pyjamas are encouraged.'),
  // C. Playful
  r('21', 'playful', 'The Wardrobe Director', 'Choose what your copilot wears for your next video call, from clothes they already own, or request a spontaneous selfie.'),
  r('22', 'playful', 'Selfie Summoning Spell', 'Request one spontaneous selfie. Unnecessary preparation and seventeen retakes are discouraged.'),
  r('23', 'playful', 'The Flirt-Off', 'Your copilot delivers their best original pickup line. You decide whether it deserves applause.'),
  r('24', 'playful', 'Face of the Day', 'Request a selfie featuring an expression of your choice. Dramatic despair is highly recommended.'),
  r('25', 'playful', 'The Voice Actor', 'Choose an accent or fictional persona for your copilot to use during the next five minutes of your call.'),
  r('26', 'playful', 'Compliment Ambush', 'Receive three unexpected compliments at random moments within the next 24 hours.', { fulfilment: Object.freeze({ kind: 'within_hours', value: 24 }) }),
  r('27', 'playful', 'The Dramatic Declaration', 'Your copilot declares their affection as though delivering the final scene of a romantic movie.'),
  r('28', 'playful', 'Profile Picture Privilege', "Choose a mutually acceptable photo for your copilot's chat profile for 24 hours.", { fulfilment: Object.freeze({ kind: 'active_for_hours', value: 24 }) }),
  r('29', 'playful', 'The Photo Recreation', 'Pick an old photo or funny pose for your copilot to recreate. Accuracy is less important than commitment.'),
  r('30', 'playful', 'Certified Heartbreaker', 'Receive a personalised explanation of exactly what your copilot finds attractive about you.'),
  // D. Thoughtful
  r('31', 'thoughtful', 'The Golden Ticket', 'You found the golden ticket! Entitles you to one reasonable wish or favor from your copilot, redeemable anytime.', {
    note: 'No wishing for unlimited wishes.', validity: Object.freeze({ kind: 'never_expires' }), rewardArt: GOLDEN_TICKET_ART,
  }),
  r('32', 'thoughtful', 'Personal Research Assistant', "Your copilot researches something you've been meaning to look into and sends you their findings."),
  r('33', 'thoughtful', 'The Decision Escape Card', 'Hand over one small, annoying everyday decision to your copilot.'),
  r('34', 'thoughtful', 'Emergency Cheer-Up Kit', "Redeem when you're having a bad day for a personalised combination of memes, messages and encouragement."),
  r('35', 'thoughtful', 'The Snack Ambassador', "Your copilot chooses a snack they think you'd love and helps arrange for you to try it."),
  r('36', 'thoughtful', 'Tiny Problem Department', "Your copilot helps you solve one manageable problem you've been putting off."),
  r('37', 'thoughtful', 'The Motivation Hotline', 'Request a personal motivational voice note before an important day or challenging task.'),
  r('38', 'thoughtful', 'Personal Playlist Curator', 'Receive a playlist of at least five songs selected specifically for you, with an explanation for each.'),
  r('39', 'thoughtful', 'The Internet Treasure Scout', 'Your copilot finds five things online that reminded them of you.'),
  r('40', 'thoughtful', 'One Hour of Undivided Attention', 'Redeem one hour of quality time together, with unnecessary notifications and distractions put aside.'),
  // E. Silly
  r('41', 'silly', 'The Terrible Portrait', 'Your copilot draws a portrait of you in five minutes. Artistic incompetence increases its collectible value.'),
  r('42', 'silly', 'Meme Procurement Officer', 'Receive five carefully selected memes that accurately describe your personality or relationship.'),
  r('43', 'silly', 'The Ridiculous Presentation', "Your copilot delivers a two-minute presentation explaining why you're objectively adorable. Imaginary statistics are encouraged."),
  r('44', 'silly', 'Personal Weather Report', 'Receive a dramatic voice note forecasting your mood, attractiveness and likelihood of being missed today.'),
  r('45', 'silly', 'The Childhood Archive', 'Your copilot shares a favourite childhood photo or funny childhood story.'),
  r('46', 'silly', 'The Embarrassing Lore Token', 'Unlock one funny, previously untold embarrassing story from your copilot.'),
  r('47', 'silly', 'The Official Award Ceremony', 'Your copilot invents an award specifically for you and delivers a suitably dramatic acceptance ceremony.'),
  r('48', 'silly', 'The Snack Review Commission', 'Choose a snack for your copilot to try and review as though they were a highly respected food critic.'),
  r('49', 'silly', 'The Mystery Message', 'Receive a surprise message at an undisclosed time within the next 48 hours.', { fulfilment: Object.freeze({ kind: 'within_hours', value: 48 }) }),
  r('50', 'silly', 'The Time Capsule', 'Your copilot writes a short message for the two of you to open together 30 days from now.', { fulfilment: Object.freeze({ kind: 'open_after_days', value: 30 }) }),
]);
const INDEX = new Map(REWARDS.map((x) => [x.id, x]));
export const rewardById = (id) => INDEX.get(id) ?? null;
