import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const flag = Math.random() > 0.5;
  return <>
    <Client
      direct={{ slot: <span>{value}</span> }}
      nested={{ outer: { slot: <span>{value}</span> } }}
      spread={{ ...{ slot: <span>{value}</span> } }}
      wrapped={({ slot: <span>{value}</span> } as object)}
      conditional={flag ? { slot: <span>{value}</span> } : {}}
      logical={flag && { slot: <span>{value}</span> }}
      attribute={<section title={{ slot: <span>{value}</span> }} />}
      array={[{ slot: [<span>{value}</span>] }]}
      multiple={{ first: <span>{value}</span>, second: <b>{value}</b> }}
      scalar={{ slot: value }}
      computed={{ [value]: "public" }}
      shorthand={{ value }}
      method={{ getValue() { return value; } }}
      clean={{ slot: <span>public</span> }}
      empty={{}}
      discarded={({ slot: <span>{value}</span> }, { slot: <b>public</b> })}
      ignored={void { slot: <span>{value}</span> }}
      guard={{ slot: <span>{value}</span> } && <b>public</b>}
      condition={{ slot: <span>{value}</span> } ? <b>public</b> : null}
      nestedDiscarded={{ slot: (<span>{value}</span>, <b>public</b>) }}
      callback={{ slot: () => <span>{value}</span> }}
    />
    <Client {...{ slot: <span>{value}</span> }} />
    <Client><section title={{ slot: <span>{value}</span> }} /></Client>
  </>;
}
