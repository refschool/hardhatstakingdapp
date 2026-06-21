const fs = require("fs");
const path = require("path");
const {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  Packer,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  WidthType
} = require("docx");

const outputPath = path.join(__dirname, "..", "YNAV_Staking_DApp_Tutorial.docx");

const colors = {
  heading: "2E74B5",
  headingDark: "1F4D78",
  text: "222222",
  muted: "5A6570",
  tableFill: "E8EEF5",
  tableAlt: "F7F9FC",
  border: "C9D3E0"
};

function paragraph(text, options = {}) {
  return new Paragraph({
    text,
    style: options.style,
    heading: options.heading,
    spacing: options.spacing,
    bullet: options.bullet,
    numbering: options.numbering,
    alignment: options.alignment,
    thematicBreak: options.thematicBreak
  });
}

function bodyText(text) {
  return paragraph(text, {
    style: "Body",
    spacing: { after: 120, line: 300 }
  });
}

function bulletText(text) {
  return paragraph(text, {
    style: "Body",
    bullet: { level: 0 },
    spacing: { after: 80, line: 300 }
  });
}

function heading(text, level) {
  const config = {
    [HeadingLevel.HEADING_1]: { before: 360, after: 200 },
    [HeadingLevel.HEADING_2]: { before: 280, after: 140 },
    [HeadingLevel.HEADING_3]: { before: 200, after: 100 }
  };

  return paragraph(text, {
    heading: level,
    spacing: config[level]
  });
}

function tableCell(text, widthPct, fill = "FFFFFF", bold = false) {
  return new TableCell({
    width: { size: widthPct, type: WidthType.PERCENTAGE },
    shading: { fill },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [
      new Paragraph({
        style: "Body",
        spacing: { after: 0, line: 280 },
        children: [
          new TextRun({
            text,
            bold,
            color: colors.text
          })
        ]
      })
    ]
  });
}

function makeTable(rows) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    rows
  });
}

const doc = new Document({
  creator: "OpenAI Codex",
  title: "YNAV Staking DApp Tutorial",
  description: "Technical tutorial for the YNAV staking dApp.",
  styles: {
    default: {
      document: {
        run: {
          font: "Calibri",
          size: 22,
          color: colors.text
        },
        paragraph: {
          spacing: {
            after: 120,
            line: 300
          }
        }
      }
    },
    paragraphStyles: [
      {
        id: "Body",
        name: "Body",
        run: {
          font: "Calibri",
          size: 22,
          color: colors.text
        },
        paragraph: {
          spacing: { after: 120, line: 300 }
        }
      },
      {
        id: "TitleCustom",
        name: "TitleCustom",
        run: {
          font: "Calibri",
          size: 32,
          bold: true,
          color: colors.headingDark
        },
        paragraph: {
          spacing: { after: 120 }
        }
      }
    ]
  },
  sections: [
    {
      properties: {
        page: {
          margin: {
            top: 1440,
            right: 1440,
            bottom: 1440,
            left: 1440
          }
        }
      },
      headers: {
        default: new Header({
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              spacing: { after: 0 },
              children: [
                new TextRun({
                  text: "YNAV Staking DApp Tutorial",
                  italics: true,
                  color: colors.muted,
                  size: 18
                })
              ]
            })
          ]
        })
      },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              spacing: { before: 120, after: 0 },
              border: {
                top: {
                  color: colors.border,
                  size: 4,
                  style: BorderStyle.SINGLE
                }
              },
              children: [
                new TextRun({
                  text: "Page ",
                  color: colors.muted,
                  size: 18
                }),
                PageNumber.CURRENT
              ]
            })
          ]
        })
      },
      children: [
        new Paragraph({
          style: "TitleCustom",
          spacing: { after: 120 },
          children: [new TextRun("YNAV Staking DApp Tutorial")]
        }),
        new Paragraph({
          style: "Body",
          spacing: { after: 240 },
          children: [
            new TextRun({
              text: "Smart contracts, staking logic, wallet integration, and frontend behavior.",
              color: colors.muted,
              size: 24
            })
          ]
        }),
        bodyText(
          "This document consolidates the main technical explanations produced during the implementation of the YNAV staking dApp. It is intended as an educational guide for understanding the token contract, the staking contract, the reward model, and the frontend behavior."
        ),
        heading("1. Project Architecture", HeadingLevel.HEADING_1),
        bodyText(
          "The project is split into two smart contracts and one web frontend. The Token contract manages the ERC20 asset YNAV. The Staking contract receives staked YNAV, tracks positions, calculates rewards over time, and pays those rewards when users claim them. The frontend is a pure JavaScript application using ethers.js to connect a wallet and read or write blockchain state."
        ),
        bulletText("Token contract: ERC20 with full supply minted at deployment."),
        bulletText("Staking contract: reward accounting, staking, unstaking, and claiming."),
        bulletText("Frontend: wallet connection, balances, pending rewards, APY, and user actions."),
        heading("2. Token Generation Event", HeadingLevel.HEADING_1),
        bodyText(
          "The Token Generation Event happens at deployment time. The constructor of Token.sol mints the entire supply in a single transaction and transfers it to the deployer address passed into the constructor."
        ),
        makeTable([
          new TableRow({
            tableHeader: true,
            children: [
              tableCell("Parameter", 35, colors.tableFill, true),
              tableCell("Value", 65, colors.tableFill, true)
            ]
          }),
          new TableRow({
            children: [tableCell("Token name", 35), tableCell("YNAV", 65)]
          }),
          new TableRow({
            children: [tableCell("Token symbol", 35, colors.tableAlt), tableCell("YNAV", 65, colors.tableAlt)]
          }),
          new TableRow({
            children: [tableCell("Initial supply", 35), tableCell("1,000,000,000 YNAV", 65)]
          }),
          new TableRow({
            children: [tableCell("Decimals", 35, colors.tableAlt), tableCell("18", 65, colors.tableAlt)]
          })
        ]),
        bodyText(
          "In Solidity, the initial supply is stored in base units. The notation using 18 decimals does not mean the token is Ether. It simply means that the ERC20 uses 18 decimal places internally, which is the standard OpenZeppelin behavior."
        ),
        heading("3. Reward Pool and Reward Rate", HeadingLevel.HEADING_1),
        bodyText(
          "The reward pool is funded from the deployer balance after the TGE. During deployment, 10,000 YNAV are transferred into the Staking contract, and notifyRewardAmount(10,000 YNAV) starts the reward campaign."
        ),
        bulletText("Reward pool token: YNAV"),
        bulletText("Reward pool amount: 10,000 YNAV"),
        bulletText("Distribution duration: 24 hours, or 86,400 seconds"),
        bodyText(
          "The rewardRate is global to the whole protocol. It is not a per-user value and it is not a per-token reward. The contract computes it by dividing the reward pool by the distribution duration."
        ),
        new Paragraph({
          style: "Body",
          spacing: { after: 120 },
          border: {
            left: { color: colors.heading, size: 10, style: BorderStyle.SINGLE }
          },
          indent: { left: 240 },
          children: [
            new TextRun({ text: "rewardRate = rewardPool / duration", bold: true }),
            new TextRun({ text: "\n10,000 / 86,400 = 0.11574074 YNAV per second" })
          ]
        }),
        heading("4. How Rewards Are Split Between Stakers", HeadingLevel.HEADING_1),
        bodyText(
          "The global rewardRate is shared proportionally between all active stakers. Each user receives a fraction of emitted rewards based on the ratio between their own stake and the total amount staked in the pool."
        ),
        bodyText(
          "Example: if one user stakes 1,000 YNAV and another stakes 2,000 YNAV, the total staked amount is 3,000 YNAV. The first user owns one third of the pool and the second user owns two thirds."
        ),
        makeTable([
          new TableRow({
            tableHeader: true,
            children: [
              tableCell("Staker", 20, colors.tableFill, true),
              tableCell("Stake", 25, colors.tableFill, true),
              tableCell("Pool share", 25, colors.tableFill, true),
              tableCell("Reward over 10,000 YNAV campaign", 30, colors.tableFill, true)
            ]
          }),
          new TableRow({
            children: [
              tableCell("A", 20),
              tableCell("1,000 YNAV", 25),
              tableCell("33.33%", 25),
              tableCell("3,333.33 YNAV", 30)
            ]
          }),
          new TableRow({
            children: [
              tableCell("B", 20, colors.tableAlt),
              tableCell("2,000 YNAV", 25, colors.tableAlt),
              tableCell("66.67%", 25, colors.tableAlt),
              tableCell("6,666.67 YNAV", 30, colors.tableAlt)
            ]
          })
        ]),
        bodyText(
          "This proportional split only remains stable if both users enter the pool at the same time and stay for the same duration. If users enter or leave at different moments, the contract recalculates their rewards lazily whenever an action occurs."
        ),
        heading("5. Core Reward Formula", HeadingLevel.HEADING_1),
        bodyText(
          "The Staking contract computes rewards on-chain through two main formulas. The first one computes the amount of reward accumulated per staked token. The second one derives each user's earned reward from that shared accumulator."
        ),
        bulletText("rewardPerToken() accumulates reward across time for the whole pool."),
        bulletText("earned(account) applies the user's staked balance to that accumulator."),
        bodyText(
          "This design avoids loops over all stakers. That is why the system remains gas-efficient even when many addresses participate."
        ),
        heading("6. Approve and Stake", HeadingLevel.HEADING_1),
        bodyText(
          "Stake is deliberately split into two transactions. The first one is approve. The second one is stake. This comes from the ERC20 standard."
        ),
        bulletText("Approve grants the Staking contract an allowance to move a given amount of YNAV."),
        bulletText("Stake uses transferFrom() to pull those approved tokens into the Staking contract."),
        bodyText(
          "Without approve, the Staking contract would have no legal permission to transfer tokens from a user's wallet. This two-step pattern is a standard security model for ERC20 applications."
        ),
        heading("7. Pending Reward and Claim", HeadingLevel.HEADING_1),
        bodyText(
          "Pending Reward means the reward already earned by a staker but not yet transferred to the wallet. It is the claimable amount visible in the interface."
        ),
        bulletText("Pending Reward should increase while the user remains staked and while the campaign is active."),
        bulletText("Claim rewards transfers the full accumulated amount automatically. No manual input is required."),
        bulletText("After a successful claim, the pending value returns to zero because the reward has been paid."),
        bodyText(
          "The claim function in this project takes no amount parameter. It always claims the full currently available reward tracked by the Staking contract."
        ),
        heading("8. APY Display", HeadingLevel.HEADING_1),
        bodyText(
          "The frontend displays an indicative APY using the current rewardRate and the total amount staked. The formula is:"
        ),
        new Paragraph({
          style: "Body",
          spacing: { after: 120 },
          border: {
            left: { color: colors.heading, size: 10, style: BorderStyle.SINGLE }
          },
          indent: { left: 240 },
          children: [
            new TextRun({ text: "APY = rewardRate × secondsPerYear / totalStaked × 100", bold: true })
          ]
        }),
        bodyText(
          "When totalStaked equals zero, the frontend displays 0% because there is no active stake base on which to compute a per-token annualized yield."
        ),
        heading("9. On-chain Logic vs Frontend Estimation", HeadingLevel.HEADING_1),
        bodyText(
          "The official staking logic is calculated on-chain. The frontend does not decide balances or rewards. It reads the smart contract and displays the result."
        ),
        bulletText("On-chain: stake, unstake, claim, rewardPerToken, earned, and reward updates."),
        bulletText("Frontend: wallet connection, transaction triggers, periodic reads, and live display."),
        bodyText(
          "For user experience, the frontend can estimate a live increase of Pending Reward between two blockchain reads. That estimate does not replace the contract. It only smooths the visual display."
        ),
        heading("10. Wallet Connection, Persistence, and Disconnect", HeadingLevel.HEADING_1),
        bodyText(
          "The frontend stores a lightweight connection snapshot in localStorage and attempts a silent reconnection after refresh. This relies on eth_accounts, which returns already authorized accounts without opening a wallet popup."
        ),
        bulletText("eth_requestAccounts actively asks the wallet to connect."),
        bulletText("eth_accounts silently returns accounts already authorized for the site."),
        bulletText("The dApp can clear its own local session, but it cannot fully disconnect Rabby on the wallet side."),
        bodyText(
          "A complete disconnect requires revoking the site permission inside Rabby. The dApp-level Disconnect button only clears the local session and resets the UI."
        ),
        heading("11. Limits of the Local Hardhat Demo", HeadingLevel.HEADING_1),
        bodyText(
          "On a local Hardhat node, block production does not always advance automatically between page refreshes. For that reason, live reward displays can be more volatile than on a public testnet or mainnet. The frontend therefore keeps a local snapshot to avoid showing a pending reward that falls back to zero after a refresh."
        ),
        heading("12. Summary", HeadingLevel.HEADING_1),
        bodyText(
          "YNAV is fully minted at deployment, the reward pool is funded inside the Staking contract, the rewardRate is global to the protocol, and each user receives a proportional share based on stake size and time in the pool. The smart contract remains the single source of truth, while the frontend provides wallet interaction and a smoother display experience."
        )
      ]
    }
  ]
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync(outputPath, buffer);
  console.log(`Wrote ${outputPath}`);
});
