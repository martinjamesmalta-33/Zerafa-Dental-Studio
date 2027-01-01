'use strict';

// Filtering never resets the reader or changes the page's scroll position.
const topicFilters=all('.topic-filters button');
const libraryEntries=all('.guide-list .library-entry');
function selectTopic(topic) {
 for(const button of topicFilters)button.setAttribute('aria-pressed',String(button.dataset.topic===topic));
 let count=0;
 for(const entry of libraryEntries) {
  entry.hidden=Boolean(topic && entry.dataset.topic!==topic);
  entry.classList.toggle('lead-story',!entry.hidden && count===0);
  if(!entry.hidden)count++;
 }
 one('#guide-results').textContent=count+(count===1?' guide':' guides')+(topic?' on '+topic.toLowerCase():' available');
}
for(const button of topicFilters)button.addEventListener('click',()=>selectTopic(button.dataset.topic));
