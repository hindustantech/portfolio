import chalk from 'chalk';
import boxen from 'boxen';
import inquirer from 'inquirer';

function printBanner(profile) {
  const banner = boxen(
    `${chalk.bold.cyan(profile.name)}\n${chalk.gray(profile.role)} • ${chalk.gray(profile.location)}`,
    { padding: 1, margin: 1, borderStyle: 'round', borderColor: 'cyan' }
  );
  console.log(banner);
}

function printHelp() {
  console.log(chalk.bold('\nAvailable Commands:'));
  const commands = [
    { cmd: 'about', desc: 'Show detailed profile' },
    { cmd: 'skills', desc: 'Show tech stack' },
    { cmd: 'experience', desc: 'Show work experience' },
    { cmd: 'projects', desc: 'Show projects' },
    { cmd: 'education', desc: 'Show education' },
    { cmd: 'workshops', desc: 'Show workshops & talks' },
    { cmd: 'contact', desc: 'Show contact information' },
    { cmd: 'interests', desc: 'Show interests' },
    { cmd: 'help', desc: 'Show this help' },
    { cmd: 'exit', desc: 'Exit portfolio' }
  ];
  commands.forEach(({ cmd, desc }) => {
    console.log(`  ${chalk.cyan(cmd.padEnd(14))} ${chalk.gray(desc)}`);
  });
  console.log();
}

async function runPortfolio(profile) {
  printBanner(profile);
  console.log(chalk.gray(profile.about));
  console.log(chalk.gray(`\nInterests: ${profile.interests.join(', ')}\n`));
  printHelp();

  while (true) {
    const { command } = await inquirer.prompt([
      {
        type: 'input',
        name: 'command',
        message: chalk.green('rupesh@portfolio:~$'),
        validate: (input) => input.trim() ? true : 'Enter a command'
      }
    ]);

    const cmd = command.trim().toLowerCase();
    
    switch (cmd) {
      case 'about':
        showAbout(profile);
        break;
      case 'skills':
        showSkills(profile);
        break;
      case 'experience':
        showExperience(profile);
        break;
      case 'projects':
        showProjects(profile);
        break;
      case 'education':
        showEducation(profile);
        break;
      case 'workshops':
        showWorkshops(profile);
        break;
      case 'contact':
        showContact(profile);
        break;
      case 'interests':
        showInterests(profile);
        break;
      case 'help':
        printHelp();
        break;
      case 'exit':
      case 'quit':
        console.log(chalk.cyan('\nThanks for visiting! Goodbye.\n'));
        process.exit(0);
      default:
        console.log(chalk.red(`Unknown command: ${cmd}. Type 'help' for available commands.`));
    }
  }
}

function showAbout(profile) {
  console.log(chalk.bold.cyan('\n📋 About Me\n'));
  console.log(`${chalk.bold('Name:')} ${profile.name}`);
  console.log(`${chalk.bold('Role:')} ${profile.role}`);
  console.log(`${chalk.bold('Location:')} ${profile.location}`);
  console.log(`\n${profile.about}`);
  console.log(chalk.gray(`\nInterests: ${profile.interests.join(', ')}\n`));
}

function showSkills(profile) {
  console.log(chalk.bold.cyan('\n🛠️  Tech Stack\n'));
  profile.skills.forEach(skill => {
    console.log(`  ${chalk.yellow(skill.category.padEnd(12))} ${skill.items.join(', ')}`);
  });
  console.log();
}

function showExperience(profile) {
  console.log(chalk.bold.cyan('\n💼 Work Experience\n'));
  profile.experience.forEach((exp, i) => {
    console.log(`\n  ${chalk.bold.white(`${i + 1}. ${exp.title}`)}`);
    console.log(`     ${chalk.cyan(exp.company)}  ${chalk.gray(exp.period)}`);
    exp.points.forEach(point => {
      console.log(`     ${chalk.gray('•')} ${point}`);
    });
  });
  console.log();
}

function showProjects(profile) {
  console.log(chalk.bold.cyan('\n🚀 Projects\n'));
  profile.projects.forEach((proj, i) => {
    console.log(`\n  ${chalk.bold.white(`${i + 1}. ${proj.name}`)}`);
    console.log(`     ${chalk.gray(`[${proj.stack}]`)}`);
    console.log(`     ${proj.desc}`);
  });
  console.log();
}

function showEducation(profile) {
  console.log(chalk.bold.cyan('\n🎓 Education\n'));
  profile.education.forEach((edu, i) => {
    console.log(`\n  ${chalk.bold.white(`${i + 1}. ${edu.degree}`)}`);
    console.log(`     ${edu.school}  ${chalk.gray(edu.period)}`);
  });
  console.log();
}

function showWorkshops(profile) {
  console.log(chalk.bold.cyan('\n🎤 Workshops & Talks\n'));
  profile.workshops.forEach((ws, i) => {
    console.log(`\n  ${chalk.bold.white(`${i + 1}. ${ws.title}`)}`);
    console.log(`     ${ws.place}  ${chalk.gray(ws.period)}`);
    console.log(`     ${ws.desc}`);
  });
  console.log();
}

function showContact(profile) {
  console.log(chalk.bold.cyan('\n📞 Contact\n'));
  console.log(`  ${chalk.yellow('Email:')}    ${profile.contact.email}`);
  console.log(`  ${chalk.yellow('Phone:')}    ${profile.contact.phone}`);
  console.log(`  ${chalk.yellow('GitHub:')}   ${profile.contact.github}`);
  console.log();
}

function showInterests(profile) {
  console.log(chalk.bold.cyan('\n❤️  Interests\n'));
  profile.interests.forEach(interest => {
    console.log(`  ${chalk.gray('•')} ${interest}`);
  });
  console.log();
}

export { runPortfolio };