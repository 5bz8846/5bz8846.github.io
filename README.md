# Tokyo Food Passport — public site

Public website: https://tokyofoodpassport.github.io/

## Source of truth

The only maintained project source and restaurant database are in [hiyan-khan/tokyo-food-globe](https://github.com/hiyan-khan/tokyo-food-globe). This Pages repository contains only the deployment workflow. It checks out that public source, runs its tests and data consistency check, and publishes the tested files here.

The site checks for source updates every 15 minutes and can also be run manually from the Actions tab. The source repository continues to publish the free backup site at https://hiyan-khan.github.io/tokyo-food-globe/ on every main-branch update.
