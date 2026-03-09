import { projectsActions } from './projects';
import { subscriptionActions } from './subscriptions';

export const server = {
    ...projectsActions,
    ...subscriptionActions
};
